"use client";

import { useState } from "react";
import { EVENT } from "../_lib/event-config";
import { playWhoosh, unlockAudio } from "../_lib/audio";
import { burst } from "../_lib/confetti";
import { useGuestName } from "../_lib/store";
import { GlitterBall } from "./GoldArt";
import { useMotion } from "./MotionProvider";
import { Drift } from "./ui";

/**
 * Envelope-style opening screen. The "open" tap doubles as the user gesture
 * iOS needs before it allows motion sensors and audio.
 */
export function EntryGate() {
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const guest = useGuestName();
  const { enable, needsPermission } = useMotion();

  if (phase === "gone") return null;

  const enter = () => {
    if (phase !== "closed") return;
    void enable(); // must run inside the tap for iOS permission
    unlockAudio();
    playWhoosh();
    setPhase("opening");
    window.setTimeout(() => burst({ y: window.innerHeight * 0.4, count: 70, power: 12 }), 450);
    window.setTimeout(() => setPhase("gone"), 1000);
  };

  const open = phase === "opening";
  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Open the invitation">
      <div className="gate-door absolute inset-y-0 left-0 w-1/2 border-r border-gold/40 bg-ink" style={{ transform: open ? "translate3d(-101%,0,0)" : "none" }} />
      <div className="gate-door absolute inset-y-0 right-0 w-1/2 border-l border-gold/40 bg-ink" style={{ transform: open ? "translate3d(101%,0,0)" : "none" }} />
      <div className="absolute inset-0 flex flex-col items-center px-8 text-center transition-opacity duration-300" style={{ opacity: open ? 0 : 1 }}>
        <Drift>
          <div className="swing">
            <GlitterBall string={150} className="w-24" />
          </div>
        </Drift>
        <Drift as="p" className="caps mt-12 text-[11px] text-white/70">
          {guest ? `${guest}, you're invited` : "You're invited"}
        </Drift>
        <p className="mt-4 whitespace-nowrap font-script text-[44px] text-white">
          <Drift as="span">{EVENT.couple.groom}</Drift> <Drift as="span" className="gold-text px-1">&amp;</Drift>{" "}
          <Drift as="span">{EVENT.couple.bride}</Drift>
        </p>
        <Drift className="mt-14">
          <button
            type="button"
            onClick={enter}
            className="caps rounded-full border border-gold/70 px-9 py-4 text-[11px] text-gold-soft transition hover:bg-gold/10 active:scale-95"
          >
            Tap to open
          </button>
        </Drift>

        {/* iOS needs a permission tap before tilt works, so say what's coming */}
        <Drift className="mt-auto flex max-w-[290px] flex-col items-center pb-10">
          <svg viewBox="0 0 40 60" className="phone-tilt w-7" aria-hidden>
            <rect x="6" y="4" width="28" height="52" rx="6" fill="none" stroke="url(#gold)" strokeWidth="2.4" />
            <path d="M16 10 H24" stroke="url(#gold)" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          {needsPermission ? (
            <p className="mt-4 text-[13px] leading-relaxed text-white/60">
              On iPhone, tap <span className="text-gold-soft">Allow</span> when asked for motion access. The invite then floats as you tilt your phone.
            </p>
          ) : (
            <p className="caps mt-4 text-[9px] text-white/40">Sound on · tilt your phone</p>
          )}
        </Drift>
      </div>
    </div>
  );
}
