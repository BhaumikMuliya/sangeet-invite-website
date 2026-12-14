"use client";

import { useEffect, useRef } from "react";

/**
 * A block of text/UI that floats as ONE group: it drifts opposite to the art
 * on tilt and scroll (driven by MotionProvider) and bobs gently when idle.
 * One group per block, not per line, keeps the page cheap to animate.
 */
export function Drift({ className = "", ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={`float-bob ${className}`} data-float="text" />;
}

/** Fades a block in as it scrolls into view. */
export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.in = "true";
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {/* fills the Reveal: a moving element is the box absolute children position
          against, so sized blocks (game board, drum kit) need it full height */}
      <Drift className="relative h-full">{children}</Drift>
    </div>
  );
}

/**
 * Loose, absolutely placed decoration. `depth` sets how much it moves with
 * tilt and scroll; `rotate` gives it a resting angle. Decorations are slightly
 * soft-focus by default (`.soft`) so the text stays the hero; pass `sharp` to opt out.
 */
export function Float({
  children,
  className = "",
  depth = 1,
  rotate = 0,
  delay = 0,
  sharp = false,
}: {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  rotate?: number;
  delay?: number;
  sharp?: boolean;
}) {
  return (
    <div className={`pointer-events-none absolute ${className}`} data-float="art" data-depth={depth} aria-hidden>
      <div className="drift" style={{ rotate: `${rotate}deg`, animationDelay: `${delay}s` }}>
        {/* blur sits on a static wrapper so it's painted once, not re-filtered every frame */}
        <div className={sharp ? "" : "soft"}>{children}</div>
      </div>
    </div>
  );
}

/** Invite-style heading: small spaced kicker over a tall condensed title. */
export function Heading({ kicker, title, align = "center" }: { kicker: string; title: React.ReactNode; align?: "left" | "center" | "right" }) {
  const a = { left: "text-left", center: "text-center", right: "text-right" }[align];
  return (
    <header className={a}>
      <p className="caps text-[11px] text-gold">{kicker}</p>
      <h2 className="mt-3 font-display text-[44px] uppercase leading-[0.95] tracking-wide text-white">{title}</h2>
    </header>
  );
}
