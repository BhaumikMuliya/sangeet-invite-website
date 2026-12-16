"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { EVENT } from "../_lib/event-config";
import { useGuestName } from "../_lib/store";
import { GlitterBall, Sparkle } from "./GoldArt";
import { useMotion } from "./MotionProvider";
import { Drift } from "./ui";

function useCountdown(targetISO: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const target = new Date(targetISO).getTime();
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [targetISO]);
  if (left == null) return null;
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// [left %, string length, width px, depth, swing delay]
const BALLS: [number, number, number, number, number][] = [
  [-6, 40, 96, 0.5, 0],
  [14, 90, 70, 0.8, -1.5],
  [33, 20, 110, 0.4, -3],
  [58, 70, 84, 0.7, -0.8],
  [80, 30, 100, 0.5, -2.2],
];

export function Hero() {
  const guest = useGuestName();
  const cd = useCountdown(EVENT.startISO);
  const { mode, needsPermission, enable } = useMotion();

  return (
    <section className="relative min-h-[100svh] overflow-hidden px-8 pb-40 pt-[230px] text-center">
      {/* hanging disco balls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[260px]" data-float="tilt" aria-hidden>
        {BALLS.map(([left, string, w, d, delay]) => (
          <div key={left} className="absolute top-0" style={{ left: `${left}%` }} data-float="art" data-depth={d}>
            <div className="swing" style={{ animationDelay: `${delay}s` }}>
              <GlitterBall string={string} style={{ width: w }} />
            </div>
          </div>
        ))}
        <Sparkle className="twinkle absolute left-[29%] top-[132px] w-5" />
        <Sparkle className="twinkle absolute left-[52%] top-[48px] w-6" style={{ animationDelay: "-1s" }} />
        <Sparkle className="twinkle absolute right-[4%] top-[160px] w-4" style={{ animationDelay: "-2s" }} />
        <Sparkle className="twinkle absolute left-[6%] top-[190px] w-3.5" style={{ animationDelay: "-1.6s" }} />
      </div>

      {/* iOS only: a quiet way back to motion if the gate prompt was skipped */}
      {needsPermission && mode !== "gyro" ? (
        <button type="button" onClick={() => void enable()} className="caps absolute right-4 top-3 z-10 text-[9px] text-white/50 underline decoration-gold/50 underline-offset-4">
          Enable tilt
        </button>
      ) : null}

      {/* the whole text block floats as one group */}
      <Drift className="relative">
        {guest ? (
          <p className="fade-in font-script text-3xl text-gold-soft">
            Dear {guest},
          </p>
        ) : null}
        <p className="caps mt-4 text-xs text-white/85">
          Join us for a
        </p>

        <h1 className="mt-4 font-display text-[92px] uppercase leading-[0.9] tracking-[0.04em]">
          <span className="glitter-text">
            {EVENT.title[0]}
          </span>
          <br />
          <span className="glitter-text">
            {EVENT.title[1]}
          </span>
        </h1>

        <p className="caps mt-8 text-xs text-white/85">
          Celebrating
        </p>
        <p className="mt-2 whitespace-nowrap font-script text-[46px] leading-tight text-white">
          <span>
            {EVENT.couple.groom}
          </span>{" "}
          <span className="gold-text px-1">
            &amp;
          </span>{" "}
          <span>
            {EVENT.couple.bride}
          </span>
        </p>
        <p className="mt-1 font-deva text-sm text-gold/80">
          {EVENT.devanagari}
        </p>

        <p className="caps mt-12 text-[10px] tabular-nums text-gold">
          <span role="timer">
            {cd ? (
              <>
                {cd.d} days <span className="text-white/30">·</span> {String(cd.h).padStart(2, "0")} hrs <span className="text-white/30">·</span>{" "}
                {String(cd.m).padStart(2, "0")} min <span className="text-white/30">·</span> {String(cd.s).padStart(2, "0")} sec
              </>
            ) : (
              "\u00a0"
            )}
          </span>
        </p>
        {/* the main call to action: filled gold so it reads as the thing to tap */}
        <div className="mt-9 flex flex-col items-center">
          <a
            href="#rsvp"
            className="rsvp-glow caps inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#f6e2a6,#d2a24c_45%,#fbe7b0_70%,#b8862f)] px-8 py-3.5 text-[11px] font-semibold text-ink transition active:scale-95"
          >
            RSVP now <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <span className="mt-3 text-[11px] text-white/50">Kindly reply by {EVENT.rsvp.deadlineLabel}</span>
        </div>
      </Drift>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2" aria-hidden>
        <Drift className="flex flex-col items-center gap-2">
          <span className="caps text-[9px] text-white/40">Scroll</span>
          <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
        </Drift>
      </div>
    </section>
  );
}
