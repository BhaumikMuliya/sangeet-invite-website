"use client";

import { useState } from "react";
import { EVENT } from "../_lib/event-config";
import { playWhoosh, unlockAudio } from "../_lib/audio";
import { burst } from "../_lib/confetti";
import { useGuestName } from "../_lib/store";
import { GlitterBall } from "./GoldArt";
import { useMotion } from "./MotionProvider";

/**
 * Envelope-style opening screen. The "open" tap doubles as the user gesture
 * iOS needs before it allows motion sensors and audio.
 */
export function EntryGate() {
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const guest = useGuestName();
  const { enable } = useMotion();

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
        <div className="swing">
          <GlitterBall string={150} className="w-24" />
        </div>
        <p className="caps mt-12 text-[11px] text-white/70">{guest ? `${guest}, you're invited` : "You're invited"}</p>
        <p className="mt-4 font-script text-5xl text-white">
          {EVENT.couple.bride} <span className="gold-text">&amp;</span> {EVENT.couple.groom}
        </p>
        <button
          type="button"
          onClick={enter}
          className="caps mt-14 rounded-full border border-gold/70 px-9 py-4 text-[11px] text-gold-soft transition hover:bg-gold/10 active:scale-95"
        >
          Tap to open
        </button>
        <p className="caps mt-auto pb-10 text-[9px] text-white/35">Sound on · tilt your phone</p>
      </div>
    </div>
  );
}
