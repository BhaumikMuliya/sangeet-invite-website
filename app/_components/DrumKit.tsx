"use client";

import { Circle, Minus, Play, Plus, Square, Trash } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { buzz, crash, getAudio, hihat, kick, snare, tom } from "../_lib/audio";
import { sparkleFrom } from "../_lib/confetti";
import { CrashArt, HiHatArt, KickArt, Note, SnareArt, Star, TomArt } from "./GoldArt";
import { Drift, Float, Heading, Reveal } from "./ui";

type DrumId = "crash" | "tom" | "hihat" | "snare" | "kick";

// laid out loosely like a kit seen from the stool
const DRUMS: { id: DrumId; label: string; key: string; pos: string; size: number; play: (t?: number) => void; Art: typeof KickArt }[] = [
  { id: "crash", label: "Crash", key: "1", pos: "left-[0%] top-0", size: 104, play: crash, Art: CrashArt },
  { id: "tom", label: "Tom", key: "2", pos: "left-[38%] top-[34px]", size: 92, play: tom, Art: TomArt },
  { id: "hihat", label: "Hi-hat", key: "3", pos: "right-[0%] top-[120px]", size: 100, play: (t) => hihat(t), Art: HiHatArt },
  { id: "snare", label: "Snare", key: "4", pos: "left-[6%] top-[176px]", size: 100, play: snare, Art: SnareArt },
  { id: "kick", label: "Kick", key: "5", pos: "left-[36%] top-[262px]", size: 128, play: kick, Art: KickArt },
];
const byId = Object.fromEntries(DRUMS.map((d) => [d.id, d])) as Record<DrumId, (typeof DRUMS)[number]>;

const GOLDS = ["#f6e2a6", "#d9b25f", "#ffffff"];
const LOOP_SECONDS = 8;

type Hit = { id: DrumId; t: number };

export function DrumKit() {
  const [hits, setHits] = useState<Record<string, number>>({});
  const [bpm, setBpm] = useState(100);
  const [beatOn, setBeatOn] = useState(false);
  const [rec, setRec] = useState<"idle" | "recording" | "ready">("idle");
  const [left, setLeft] = useState(LOOP_SECONDS);
  const [looping, setLooping] = useState(false);
  const [count, setCount] = useState(0);

  const padRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const recording = useRef<{ start: number; hits: Hit[] } | null>(null);
  const take = useRef<Hit[]>([]);

  /** Light a pad up (used by taps and by scheduled loop/beat hits). */
  const flash = useCallback((id: DrumId, sparkle: boolean) => {
    setHits((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }));
    const el = padRefs.current[id];
    if (sparkle && el) sparkleFrom(el, GOLDS);
  }, []);

  const strike = useCallback(
    (id: DrumId) => {
      byId[id].play();
      buzz(12);
      flash(id, true);
      const r = recording.current;
      const a = getAudio();
      if (r && a) r.hits.push({ id, t: a.ctx.currentTime - r.start });
    },
    [flash],
  );

  // keys 1–5 on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = DRUMS.find((x) => x.key === e.key);
      if (d && !e.repeat) strike(d.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [strike]);

  /* ── tempo beat: kick / hat / snare groove, look-ahead scheduled ── */
  useEffect(() => {
    if (!beatOn) return;
    const a = getAudio();
    if (!a) return;
    const step = 60 / bpm / 2; // eighth notes
    let next = a.ctx.currentTime + 0.06;
    let n = 0;
    const id = window.setInterval(() => {
      while (next < a.ctx.currentTime + 0.12) {
        const s = n % 8;
        hihat(next, s % 2 ? 0.45 : 0.75);
        if (s === 0 || s === 5) kick(next, 0.9);
        if (s === 2 || s === 6) snare(next, 0.7);
        const delay = Math.max(0, (next - a.ctx.currentTime) * 1000);
        if (s === 0 || s === 5) window.setTimeout(() => flash("kick", false), delay);
        if (s === 2 || s === 6) window.setTimeout(() => flash("snare", false), delay);
        next += step;
        n++;
      }
    }, 25);
    return () => window.clearInterval(id);
  }, [beatOn, bpm, flash]);

  /* ── 8-second recorder ── */
  const startRecording = () => {
    const a = getAudio();
    if (!a) return;
    setLooping(false);
    recording.current = { start: a.ctx.currentTime, hits: [] };
    setRec("recording");
    setLeft(LOOP_SECONDS);
    const started = performance.now();
    const id = window.setInterval(() => {
      const remaining = Math.max(0, LOOP_SECONDS - (performance.now() - started) / 1000);
      setLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        take.current = recording.current?.hits ?? [];
        recording.current = null;
        setCount(take.current.length);
        setRec(take.current.length ? "ready" : "idle");
      }
    }, 100);
  };

  // loop playback of the take, every 8 seconds
  useEffect(() => {
    if (!looping || !take.current.length) return;
    const a = getAudio();
    if (!a) return;
    const events = [...take.current].sort((x, y) => x.t - y.t);
    let base = a.ctx.currentTime + 0.08;
    let i = 0;
    const id = window.setInterval(() => {
      for (;;) {
        const ev = events[i];
        const at = base + ev.t;
        if (at > a.ctx.currentTime + 0.12) break;
        byId[ev.id].play(at);
        window.setTimeout(() => flash(ev.id, false), Math.max(0, (at - a.ctx.currentTime) * 1000));
        i++;
        if (i >= events.length) {
          i = 0;
          base += LOOP_SECONDS;
        }
      }
    }, 25);
    return () => window.clearInterval(id);
  }, [looping, flash]);

  const clearTake = () => {
    setLooping(false);
    take.current = [];
    setCount(0);
    setRec("idle");
  };

  const ctl = "caps flex items-center gap-2 text-[10px] text-gold-soft transition hover:text-white disabled:opacity-30";

  return (
    <section id="beats" className="relative px-8 pb-32 pt-8">
      <Float className="left-6 top-2" depth={1.3} rotate={-12}>
        <Note className="w-6" />
      </Float>
      <Float className="right-10 top-24" depth={0.8} delay={-2}>
        <Star filled className="twinkle w-4" />
      </Float>

      <Reveal>
        <Heading kicker="Sound on" title={<>Drop the<br />beat</>} />
        <Drift as="p" className="mx-auto mt-5 max-w-[270px] text-center text-sm leading-relaxed text-white/55">
          Play the kit, add a tempo beat underneath, then record 8 seconds and loop it.
        </Drift>
      </Reveal>

      <Reveal className="relative mt-14 h-[430px]">
        {DRUMS.map((d) => (
          <Drift key={d.id} className={`absolute ${d.pos}`} strength={0.8}>
            <button
              ref={(el) => {
                padRefs.current[d.id] = el;
              }}
              type="button"
              aria-label={d.label}
              onPointerDown={(e) => {
                e.preventDefault();
                strike(d.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  strike(d.id);
                }
              }}
              className="flex select-none flex-col items-center gap-3 text-gold-soft outline-none"
              style={{ touchAction: "manipulation" }}
            >
              <span className="relative grid place-items-center rounded-full border border-gold/60 transition active:scale-95" style={{ width: d.size, height: d.size }}>
                {hits[d.id] ? <span key={hits[d.id]} className="ripple absolute inset-0 rounded-full border-2 border-gold" /> : null}
                <span key={`i${hits[d.id] ?? 0}`} className={hits[d.id] ? "drum-hit block" : "block"}>
                  <d.Art style={{ width: d.size * 0.58 }} />
                </span>
              </span>
              <span className="caps text-[10px] text-white/70">{d.label}</span>
            </button>
          </Drift>
        ))}
      </Reveal>

      {/* tempo beat */}
      <Drift className="mt-10 flex items-center justify-center gap-6">
        <button type="button" onClick={() => setBeatOn((b) => !b)} className={ctl}>
          {beatOn ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
          {beatOn ? "Stop beat" : "Tempo beat"}
        </button>
        <span className="flex items-center gap-3">
          <button type="button" onClick={() => setBpm((b) => Math.max(70, b - 5))} className="text-gold-soft" aria-label="Slower">
            <Minus className="h-4 w-4" />
          </button>
          <span className="caps w-[72px] text-center text-[10px] tabular-nums text-white/80">{bpm} bpm</span>
          <button type="button" onClick={() => setBpm((b) => Math.min(160, b + 5))} className="text-gold-soft" aria-label="Faster">
            <Plus className="h-4 w-4" />
          </button>
        </span>
      </Drift>

      {/* recorder */}
      <Drift className="mt-10 text-center">
        {rec === "recording" ? (
          <div>
            <p className="caps flex items-center justify-center gap-2 text-[10px] text-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff5a5a]" /> Recording · {Math.ceil(left)}s
            </p>
            <div className="mx-auto mt-4 h-px max-w-[220px] bg-white/10">
              <div className="h-px origin-left bg-gold" style={{ transform: `scaleX(${1 - left / LOOP_SECONDS})` }} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-6">
            <button type="button" onClick={startRecording} className={ctl}>
              <Circle className="h-3 w-3 fill-[#ff5a5a] text-[#ff5a5a]" /> {rec === "ready" ? "Record again" : "Record 8s"}
            </button>
            {rec === "ready" ? (
              <>
                <button type="button" onClick={() => setLooping((l) => !l)} className={ctl}>
                  {looping ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
                  {looping ? "Stop loop" : "Play loop"}
                </button>
                <button type="button" onClick={clearTake} className={ctl} aria-label="Clear recording">
                  <Trash className="h-3.5 w-3.5" />
                </button>
              </>
            ) : null}
          </div>
        )}
        <p className="caps mt-4 text-[9px] text-white/35">
          {rec === "ready" ? `${count} hits recorded` : rec === "recording" ? "Play anything" : "Recording starts on tap"}
        </p>
      </Drift>
    </section>
  );
}
