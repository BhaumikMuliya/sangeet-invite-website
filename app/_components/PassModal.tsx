"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { buzz, playWin } from "../_lib/audio";
import { celebrate } from "../_lib/confetti";
import { EVENT } from "../_lib/event-config";
import { savePass } from "../_lib/pass-image";
import { type Rsvp, passNumber } from "../_lib/rsvp";
import { GlitterBall } from "./GoldArt";

/** The guest's pass, as seen on screen (the PNG is drawn separately in pass-image.ts). */
function Pass({ r }: { r: Rsvp }) {
  return (
    <div className="pass-card relative w-[300px] overflow-hidden rounded-[22px] bg-[linear-gradient(180deg,#23214a_0%,#121128_45%,#1a1938_100%)] px-6 pb-6 pt-0 text-center text-white shadow-[0_30px_80px_rgba(0,0,0,.6)]">
      {/* gold frame */}
      <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-gold/70" />
      <div className="pointer-events-none absolute inset-[13px] rounded-[12px] border border-gold/25" />

      <div className="relative mx-auto flex w-16 flex-col items-center">
        <span className="h-4 w-px bg-[#c9c9d6]" />
        <GlitterBall string={0} className="w-14" />
      </div>

      <p className="caps mt-4 text-[9px] text-gold">You&apos;re on the list</p>
      <p className="glitter-text mt-2 font-display text-[40px] uppercase leading-none tracking-[0.04em]">{EVENT.title.join(" ")}</p>
      <p className="mt-1 font-script text-[28px] leading-tight">
        {EVENT.couple.groom} <span className="gold-text">&amp;</span> {EVENT.couple.bride}
      </p>

      {/* perforation with ticket notches */}
      <div className="relative -mx-6 my-5 h-6">
        <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-ink" />
        <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-ink" />
        <span className="absolute inset-x-6 top-1/2 border-t border-dashed border-gold/50" />
      </div>

      <p className="caps text-[8px] text-gold-soft/70">Guest</p>
      <p className="mt-1 truncate font-script text-[38px] leading-tight">{r.name}</p>

      {/* the count needs little room; the persona gets the rest */}
      <div className="mt-4 grid grid-cols-[76px_1fr] items-center divide-x divide-gold/30">
        <div>
          <p className="caps text-[8px] text-gold-soft/70">Admit</p>
          <p className="mt-1 font-display text-3xl leading-9">{r.guests}</p>
        </div>
        <div className="pl-3">
          <p className="caps text-[8px] text-gold-soft/70">On the floor</p>
          <p className="gold-text mt-1 whitespace-nowrap font-sans text-[14px] font-semibold leading-9 tracking-wide">{r.promise}</p>
        </div>
      </div>

      <p className="caps mt-5 text-[8px] text-white/85">
        {EVENT.dayLabel}, {EVENT.dateLabel} · {EVENT.timeLabel.replace(" onwards", "")}
      </p>
      <p className="caps mt-2 text-[8px] leading-relaxed text-white/65">
        {EVENT.venue.name}
        <br />
        {EVENT.venue.city}
      </p>

      <div className="caps mt-5 flex justify-between text-[7px] text-gold">
        <span>No. {passNumber(r.id)}</span>
        <span>{EVENT.hashtag}</span>
      </div>

      {/* one sweep of light across the foil */}
      <span className="pass-shine pointer-events-none absolute inset-0" aria-hidden />
    </div>
  );
}

export function PassModal({ rsvp, fresh, onClose }: { rsvp: Rsvp; fresh: boolean; onClose: () => void }) {
  const [saving, setSaving] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    let t = 0;
    if (fresh) {
      // the pass lands, then the party starts
      t = window.setTimeout(() => {
        celebrate();
        playWin();
        buzz(40);
      }, 750);
    }
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [fresh, onClose]);

  const download = async () => {
    setSaving(true);
    try {
      await savePass(rsvp);
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="fade-in fixed inset-0 z-[95] flex flex-col items-center overflow-y-auto overscroll-contain bg-[#07070df7] px-6 pb-8 pt-16" role="dialog" aria-modal="true" aria-label="Your guest pass" onClick={onClose}>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close pass"
        className="fixed right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {/* stopPropagation: taps on the pass itself don't close it */}
      <div onClick={(e) => e.stopPropagation()} className="pass-fit my-auto flex flex-col items-center">
        <div data-float="tilt">
          <div className="pass-in">
            <Pass r={rsvp} />
          </div>
        </div>

        <div className="fade-in mt-6 flex items-center gap-6" style={{ animationDelay: "0.9s" }}>
          <button
            type="button"
            onClick={download}
            disabled={saving}
            className="caps flex items-center gap-2 rounded-full border border-gold/70 px-6 py-3 text-[10px] text-gold-soft transition hover:bg-gold/10 active:scale-95 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> {saving ? "Preparing" : "Download pass"}
          </button>
          <button type="button" onClick={onClose} className="caps text-[10px] text-white/60 underline decoration-white/20 underline-offset-[6px] hover:text-white">
            Continue
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
