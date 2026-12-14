"use client";

import { useEffect, useRef } from "react";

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
      <div className="counter" data-float>
        {children}
      </div>
    </div>
  );
}

/**
 * Loose, absolutely placed decoration. `depth` sets how much it moves with
 * tilt and scroll; `rotate` gives it a resting angle so pieces feel scattered.
 */
export function Float({
  children,
  className = "",
  depth = 1,
  rotate = 0,
  delay = 0,
  drift = true,
}: {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  rotate?: number;
  delay?: number;
  drift?: boolean;
}) {
  return (
    <div className={`parallax pointer-events-none absolute ${className}`} style={{ ["--d" as string]: depth }} data-float aria-hidden>
      <div
        className={drift ? "drift" : ""}
        style={{ ["--r0" as string]: `${rotate}deg`, transform: drift ? undefined : `rotate(${rotate}deg)`, animationDelay: `${delay}s` }}
      >
        {children}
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
