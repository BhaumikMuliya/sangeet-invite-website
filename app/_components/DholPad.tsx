"use client";

import { AudioWaveform, Hand, Megaphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buzz, dagga, getAudio, playAirhorn, playBassDrop, playClap, playDhol, tilli } from "../_lib/audio";
import { celebrate, sparkleFrom } from "../_lib/confetti";
import { DholArt, Note, Star } from "./GoldArt";
import { Float, Heading, Reveal } from "./ui";

const GOLDS = ["#f6e2a6", "#d9b25f", "#ffffff"];

// `pos` scatters the four pads so they don't sit in a rigid grid
const PADS = [
  { id: "dhol", label: "Dhol", play: playDhol, key: "1", pos: "left-[4%] top-0", size: 128 },
  { id: "horn", label: "Airhorn", play: playAirhorn, key: "2", pos: "right-[6%] top-[70px]", size: 104 },
  { id: "drop", label: "Bass drop", play: playBassDrop, key: "3", pos: "left-[16%] top-[210px]", size: 104 },
  { id: "clap", label: "Clap", play: playClap, key: "4", pos: "right-[2%] top-[250px]", size: 120 },
] as const;

function PadIcon({ id }: { id: string }) {
  if (id === "dhol") return <DholArt className="w-16" />;
  if (id === "horn") return <Megaphone className="h-8 w-8" strokeWidth={1.4} />;
  if (id === "drop") return <AudioWaveform className="h-8 w-8" strokeWidth={1.4} />;
  return <Hand className="h-8 w-8" strokeWidth={1.4} />;
}

// 8-step bhangra groove: D = bass, T = treble
const GROOVE = ["DT", "", "T", "T", "D", "T", "DT", "T"];

export function DholPad() {
  const [hits, setHits] = useState<Record<string, number>>({});
  const [hype, setHype] = useState(0);
  const [looping, setLooping] = useState(false);
  const maxed = useRef(false);
  const padRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const trigger = (pad: (typeof PADS)[number]) => {
    pad.play();
    buzz(14);
    setHits((h) => ({ ...h, [pad.id]: (h[pad.id] ?? 0) + 1 }));
    const el = padRefs.current[pad.id];
    if (el) sparkleFrom(el, GOLDS);
    setHype((v) => {
      const next = Math.min(100, v + 9);
      if (next >= 100 && !maxed.current) {
        maxed.current = true;
        celebrate();
      }
      return next;
    });
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setHype((v) => {
        const next = Math.max(0, v - 3);
        if (next < 60) maxed.current = false;
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  // keys 1-4 on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const pad = PADS.find((p) => p.key === e.key);
      if (pad && !e.repeat) trigger(pad);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // auto-dhol loop with look-ahead scheduling for tight timing
  useEffect(() => {
    if (!looping) return;
    const a = getAudio();
    if (!a) return;
    const stepDur = 60 / 104 / 2;
    let next = a.ctx.currentTime + 0.05;
    let step = 0;
    const id = window.setInterval(() => {
      while (next < a.ctx.currentTime + 0.12) {
        const s = GROOVE[step % GROOVE.length];
        if (s.includes("D")) dagga(next, step % 4 === 0 ? 1 : 0.75);
        if (s.includes("T")) tilli(next, step % 2 ? 0.55 : 0.8);
        next += stepDur;
        step++;
      }
    }, 25);
    return () => window.clearInterval(id);
  }, [looping]);

  return (
    <section id="beats" className="relative px-8 pb-32 pt-8">
      <Float className="left-6 top-2" depth={1.1} rotate={-12}>
        <Note className="w-6" />
      </Float>
      <Float className="right-10 top-24" depth={0.7} drift={false}>
        <Star filled className="twinkle w-4" />
      </Float>

      <Reveal>
        <Heading kicker="Sound on" title={<>Drop the<br />beat</>} />
        <p className="mx-auto mt-5 max-w-[260px] text-center text-sm leading-relaxed text-white/55">
          Tap a ring. Stack the airhorn on the dhol and watch the line fill up.
        </p>
      </Reveal>

      <Reveal className="relative mt-14 h-[390px]">
        {PADS.map((pad) => (
          <button
            key={pad.id}
            ref={(el) => {
              padRefs.current[pad.id] = el;
            }}
            type="button"
            aria-label={pad.label}
            onPointerDown={(e) => {
              e.preventDefault();
              trigger(pad);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                trigger(pad);
              }
            }}
            className={`absolute flex select-none flex-col items-center gap-3 text-gold-soft outline-none ${pad.pos}`}
            style={{ touchAction: "manipulation" }}
          >
            <span
              className="relative grid place-items-center rounded-full border border-gold/70 transition active:scale-95"
              style={{ width: pad.size, height: pad.size }}
            >
              {hits[pad.id] ? <span key={hits[pad.id]} className="ripple absolute inset-0 rounded-full border-2 border-gold" /> : null}
              <PadIcon id={pad.id} />
            </span>
            <span className="caps text-[10px] text-white/70">{pad.label}</span>
          </button>
        ))}
      </Reveal>

      <div className="mx-auto mt-6 max-w-[260px]">
        <div className="h-px w-full bg-white/10">
          <div className="h-px origin-left bg-gold transition-transform duration-200" style={{ transform: `scaleX(${hype / 100})` }} />
        </div>
        <p className="caps mt-3 text-center text-[9px] text-white/40">{hype >= 100 ? "Peak sangeet energy" : "Hype"}</p>
      </div>

      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={() => setLooping((l) => !l)}
          className="caps text-[10px] text-gold-soft underline decoration-gold/50 underline-offset-[6px]"
        >
          {looping ? "Stop the dhol loop" : "Play the dhol loop"}
        </button>
      </div>
    </section>
  );
}
