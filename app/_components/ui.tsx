"use client";

import { useEffect, useId, useRef } from "react";

/* ── deterministic randomness (same on server and client) ── */
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const signed = (r: () => number, min: number, max: number) => (r() < 0.5 ? -1 : 1) * (min + r() * (max - min));

/** Each element gets its own tilt direction, tilt rotation, scroll speed and idle bob. */
function driftVars(key: string, strength: number): React.CSSProperties {
  const r = rng(hash(key));
  return {
    ["--cx" as string]: (signed(r, 5, 15) * strength).toFixed(2),
    ["--cy" as string]: (signed(r, 4, 12) * strength).toFixed(2),
    ["--cr" as string]: signed(r, 0.4, 2.2).toFixed(2),
    ["--cs" as string]: (signed(r, 8, 26) * strength).toFixed(2),
    ["--bx" as string]: `${signed(r, 1, 4).toFixed(1)}px`,
    ["--by" as string]: `${signed(r, 2, 6).toFixed(1)}px`,
    ["--bd" as string]: `${(2.6 + r() * 3).toFixed(2)}s`,
    ["--bdl" as string]: `${(-r() * 5).toFixed(2)}s`,
  };
}

/**
 * Wraps any element so it floats on its own: a unique response to tilt and
 * scroll (CSS .dx) plus a slow idle bob, so nothing on the page sits still.
 */
export function Drift({
  children,
  className = "",
  as: Tag = "div",
  strength = 1,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "span" | "p" | "h1" | "h2";
  strength?: number;
  style?: React.CSSProperties;
}) {
  const id = useId();
  return (
    <Tag className={`dx ${className}`} style={{ ...driftVars(id, strength), ...style }} data-float>
      {children}
    </Tag>
  );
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
      {children}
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
    <div className={`parallax pointer-events-none absolute ${className}`} style={{ ["--d" as string]: depth }} data-float aria-hidden>
      <div className={`drift ${sharp ? "" : "soft"}`} style={{ ["--r0" as string]: `${rotate}deg`, animationDelay: `${delay}s` }}>
        {children}
      </div>
    </div>
  );
}

/** Invite-style heading: small spaced kicker over a tall condensed title, each floating on its own. */
export function Heading({ kicker, title, align = "center" }: { kicker: string; title: React.ReactNode; align?: "left" | "center" | "right" }) {
  const a = { left: "text-left", center: "text-center", right: "text-right" }[align];
  return (
    <header className={a}>
      <Drift as="p" className="caps text-[11px] text-gold">
        {kicker}
      </Drift>
      <Drift as="h2" strength={1.3} className="mt-3 font-display text-[44px] uppercase leading-[0.95] tracking-wide text-white">
        {title}
      </Drift>
    </header>
  );
}
