"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { playTick } from "../_lib/audio";
import { EVENT } from "../_lib/event-config";
import { useRsvpOpen, useSavedRsvp } from "../_lib/rsvp";

/**
 * Floating "RSVP" button that follows guests down the page, so the reply is
 * never more than a tap away. Appears only once the guest has scrolled past
 * the RSVP section (or halfway down the page) without replying; hidden while
 * the RSVP section is on screen, once they have replied, and after the
 * reply-by date.
 */
export function RsvpBar() {
  const saved = useSavedRsvp();
  const open = useRsvpOpen();
  const [past, setPast] = useState(false);

  useEffect(() => {
    const rsvp = document.getElementById("rsvp");
    if (!rsvp) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = rsvp.getBoundingClientRect();
      const passedRsvp = box.bottom < 0;
      const onScreen = box.top < window.innerHeight && box.bottom > 0;
      const halfway = window.scrollY + window.innerHeight / 2 > document.documentElement.scrollHeight / 2;
      setPast(!onScreen && (passedRsvp || halfway));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // only for guests who scrolled past the RSVP without replying
  const show = open && !saved && past;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-[80] mx-auto flex max-w-[430px] justify-center px-6 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
        show ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
      }`}
      style={{ bottom: "calc(18px + env(safe-area-inset-bottom))" }}
      aria-hidden={!show}
    >
      <a
        href="#rsvp"
        tabIndex={show ? 0 : -1}
        onClick={() => playTick(1500)}
        className="rsvp-glow pointer-events-auto flex items-center gap-3 rounded-full bg-[linear-gradient(135deg,#f6e2a6,#d2a24c_45%,#fbe7b0_70%,#b8862f)] py-3 pl-6 pr-4 text-ink shadow-[0_10px_30px_rgba(0,0,0,.55)] transition active:scale-95"
      >
        <span className="flex flex-col leading-tight">
          <span className="caps text-[11px] font-semibold">RSVP now</span>
          <span className="text-[11px] font-medium opacity-75">Kindly reply by {EVENT.rsvp.deadlineLabel}</span>
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-gold-soft">
          <ArrowRight className="h-4 w-4" />
        </span>
      </a>
    </div>
  );
}
