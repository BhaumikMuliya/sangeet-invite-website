"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buzz, playTick, playWin } from "../_lib/audio";
import { burst } from "../_lib/confetti";
import { GlitterBall, KurtaArt, LehengaArt, Marigold, Sparkle, Squiggle, Star } from "./GoldArt";
import { Drift, Float, Heading, Reveal } from "./ui";

/** Edit freely; the wheel adapts to any number of slices (6–10 looks best). */
const WARDROBE = {
  him: [
    { name: "Velvet Bandhgala", short: "Bandhgala", tip: "Jewel tones and sharp shoulders. Built for the spotlight." },
    { name: "Kurta & Nehru Jacket", short: "Nehru Jkt", tip: "Classic, breathable, and it moves with every step." },
    { name: "Sequin Blazer", short: "Sequins", tip: "Catches every light the DJ throws at you." },
    { name: "Indo-Western Jodhpuri", short: "Jodhpuri", tip: "Royal cut, modern ease. Bhangra-ready." },
    { name: "Shimmer Kurta & Sneakers", short: "Kurta+Kix", tip: "Comfort on the floor, drip in the photos." },
    { name: "Silk Shirt & Dhoti Pants", short: "Dhoti", tip: "Loose, fluid, and very hard to out-dance." },
    { name: "Black Bandi Set", short: "Bandi", tip: "Minimal, sharp, glows under the lights." },
    { name: "Metallic Kurta Set", short: "Metallic", tip: "Liquid shine. Walk in slow-mo." },
  ],
  her: [
    { name: "Mirror-Work Lehenga", short: "Mirrors", tip: "Catch every light in the room. The disco ball is jealous." },
    { name: "Sequin Saree", short: "Sequins", tip: "Drape it, pin it, thumka in it." },
    { name: "Sharara Set", short: "Sharara", tip: "Every twirl is a moment." },
    { name: "Metallic Cocktail Gown", short: "Gown", tip: "Liquid shine, total main-character energy." },
    { name: "Indo-Western Cape Set", short: "Cape", tip: "It flows on every spin." },
    { name: "Flared Anarkali", short: "Anarkali", tip: "Made for spinning till the lights blur." },
    { name: "Glitter Co-ord & Sneakers", short: "Co-ord", tip: "Dance all night, comfortably." },
    { name: "Shimmer Jumpsuit", short: "Jumpsuit", tip: "Zero fuss, maximum glow." },
  ],
} as const;

type Who = keyof typeof WARDROBE;

const R = 132;
const C = 150;
const FRICTION = 0.982; // per 60fps frame
const BULBS = 24;

function polar(deg: number, r: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  // rounded so server and browser maths agree exactly (avoids hydration mismatches)
  return [Math.round((C + r * Math.cos(a)) * 100) / 100, Math.round((C + r * Math.sin(a)) * 100) / 100] as const;
}
const mod = (a: number, n: number) => ((a % n) + n) % n;

export function OutfitWheel() {
  const [who, setWho] = useState<Who>("her");
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<number | null>(null);

  const options = WARDROBE[who];
  const N = options.length;
  const SLICE = 360 / N;

  const wheelRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  const velocity = useRef(0);
  const raf = useRef(0);
  const lastIdx = useRef(0);
  const drag = useRef<{ last: number; t: number; v: number } | null>(null);

  const indexAt = useCallback((deg: number) => mod(Math.round(mod(-deg, 360) / SLICE), N), [N, SLICE]);

  const paint = useCallback(() => {
    if (wheelRef.current) wheelRef.current.style.transform = `rotate(${angle.current}deg)`;
    const idx = indexAt(angle.current);
    if (idx !== lastIdx.current) {
      lastIdx.current = idx;
      playTick(2100);
      // the pointer flicks against each peg, then springs back
      const p = pointerRef.current;
      if (p) {
        p.style.transition = "none";
        p.style.transform = `translateX(-50%) rotate(${velocity.current >= 0 ? -22 : 22}deg)`;
        requestAnimationFrame(() => {
          p.style.transition = "transform .18s cubic-bezier(.3,1.8,.5,1)";
          p.style.transform = "translateX(-50%) rotate(0deg)";
        });
      }
    }
  }, [indexAt]);

  const land = useCallback(() => {
    setSpinning(false);
    const idx = indexAt(angle.current);
    setLanded(idx);
    playWin();
    buzz(40);
    const r = wheelRef.current?.getBoundingClientRect();
    if (r) burst({ x: r.left + r.width / 2, y: r.top + 20, count: 60, power: 9, colors: ["#f6e2a6", "#d9b25f", "#ffffff", "#d8d8e2"] });
  }, [indexAt]);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - prev) / 16.67;
      prev = now;
      velocity.current *= Math.pow(FRICTION, dt);
      angle.current += velocity.current * dt;
      paint();
      if (Math.abs(velocity.current) < 0.04) {
        velocity.current = 0;
        land();
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [land, paint]);

  const spinWith = (v: number) => {
    velocity.current = v;
    setSpinning(true);
    setLanded(null);
    buzz(15);
    run();
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* ── flick to spin ── */
  const pointerAngle = (e: React.PointerEvent) => {
    const r = wheelRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { last: pointerAngle(e), t: performance.now(), v: 0 };
    setLanded(null);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = pointerAngle(e);
    let delta = a - d.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const now = performance.now();
    const frames = Math.max(0.5, (now - d.t) / 16.67);
    d.v = d.v * 0.6 + (delta / frames) * 0.4;
    d.last = a;
    d.t = now;
    angle.current += delta;
    velocity.current = d.v;
    paint();
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (Math.abs(d.v) > 1.2) {
      // a flick: keep its direction, but make sure it's a satisfying spin
      const v = Math.sign(d.v) * Math.min(34, Math.max(14, Math.abs(d.v) * 1.6));
      spinWith(v);
    }
  };

  const choose = (w: Who) => {
    if (w === who || spinning) return;
    setWho(w);
    setLanded(null);
    playTick(1200);
  };

  const outfit = landed != null ? options[landed] : null;

  return (
    <section id="outfit" className="relative px-8 pb-32 pt-8">
      <Float className="right-6 top-0" depth={1.2}>
        <Marigold className="spin-slow w-12" />
      </Float>
      <Float className="left-4 top-40" depth={0.8} delay={-2}>
        <Star className="twinkle w-5" />
      </Float>
      <Float className="right-3 top-[470px]" depth={1.4} delay={-1}>
        <Sparkle className="twinkle w-4" />
      </Float>

      <Reveal>
        <Heading kicker="Still deciding?" title={<>What to<br />wear</>} />
      </Reveal>

      {/* Him / Her: two line-art outfits, a gold squiggle slides under the chosen one */}
      <Reveal className="mt-12">
        <Drift className="relative mx-auto flex max-w-[260px] justify-between">
          {(["him", "her"] as const).map((w) => {
            const on = who === w;
            return (
              <button
                key={w}
                type="button"
                onClick={() => choose(w)}
                aria-pressed={on}
                className="group flex w-[110px] flex-col items-center"
              >
                <span className={`block transition duration-500 ${on ? "scale-110" : "scale-90 opacity-35 group-hover:opacity-60"}`}>
                  {w === "him" ? <KurtaArt className="h-20 w-20" /> : <LehengaArt className="h-20 w-20" />}
                </span>
                <span className={`mt-2 font-script text-4xl transition ${on ? "text-white" : "text-white/35"}`}>{w === "him" ? "Him" : "Her"}</span>
              </button>
            );
          })}
          <span
            className="absolute -bottom-3 left-0 w-[110px] transition-transform duration-500 ease-[cubic-bezier(.5,1.6,.4,1)]"
            style={{ transform: `translateX(${who === "him" ? 0 : 150}px)` }}
            aria-hidden
          >
            <Squiggle className="mx-auto w-16" />
          </span>
        </Drift>
      </Reveal>

      <Reveal className="mt-16">
        <Drift strength={0.6}>
          <div className="relative mx-auto aspect-square w-full max-w-[300px] select-none">
            {/* pointer */}
            <svg
              ref={pointerRef}
              viewBox="0 0 30 40"
              className="absolute left-1/2 top-[-18px] z-10 w-7 origin-[50%_30%] drop-shadow-[0_2px_6px_rgba(0,0,0,.6)]"
              style={{ transform: "translateX(-50%)" }}
              aria-hidden
            >
              <path d="M15 38 C6 24 3 18 3 13 A12 12 0 0 1 27 13 C27 18 24 24 15 38Z" fill="url(#gold)" />
              <circle cx="15" cy="13" r="4.5" fill="#0a0a10" />
            </svg>

            <div
              ref={wheelRef}
              className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <svg viewBox="0 0 300 300" className="h-full w-full">
                <circle cx={C} cy={C} r={R + 14} fill="#0d0c1c" stroke="url(#gold)" strokeWidth="2" />
                <circle cx={C} cy={C} r={R + 3} fill="none" stroke="url(#gold)" strokeWidth="1" opacity=".5" />
                {options.map((o, i) => {
                  const hot = landed === i;
                  const [x, y] = polar(i * SLICE + SLICE / 2, R);
                  return (
                    <g key={o.name}>
                      <path
                        d={`M${C} ${C} L${polar(i * SLICE - SLICE / 2, R).join(" ")} A${R} ${R} 0 0 1 ${polar(i * SLICE + SLICE / 2, R).join(" ")} Z`}
                        fill="#d9b25f"
                        fillOpacity={hot ? 0.38 : i % 2 ? 0.04 : 0.12}
                        style={{ transition: "fill-opacity .4s" }}
                      />
                      <line x1={C} y1={C} x2={x} y2={y} stroke="url(#gold)" strokeWidth="1" opacity=".8" />
                      <g transform={`rotate(${i * SLICE} ${C} ${C})`}>
                        <text
                          x={C}
                          y={34}
                          transform={`rotate(90 ${C} 34)`}
                          dominantBaseline="middle"
                          fontSize="9"
                          fill={hot ? "#fbe7b0" : "#f5f3ee"}
                          letterSpacing="2.2"
                          style={{ fontFamily: "var(--font-montserrat)", fontWeight: 600, textTransform: "uppercase" }}
                        >
                          {o.short}
                        </text>
                      </g>
                    </g>
                  );
                })}
                {/* rim bulbs: chase while spinning, twinkle at rest */}
                <g className={spinning ? "bulbs-chase" : "bulbs-idle"}>
                  {Array.from({ length: BULBS }, (_, i) => {
                    const [bx, by] = polar((i * 360) / BULBS, R + 8.5);
                    return <circle key={i} cx={bx} cy={by} r="2.6" fill={i % 2 ? "#fbe7b0" : "#ffffff"} style={{ animationDelay: `${(i % 2) * -0.3}s` }} />;
                  })}
                </g>
              </svg>
            </div>

            {/* hub: a tiny disco ball you tap to spin */}
            <button
              type="button"
              onClick={() => !spinning && spinWith(18 + Math.random() * 12)}
              disabled={spinning}
              aria-label="Spin the wheel"
              className="absolute left-1/2 top-1/2 grid h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-ink transition hover:scale-105 active:scale-90"
            >
              <GlitterBall string={0} className={`w-12 ${spinning ? "spin-record" : ""}`} />
            </button>
          </div>
        </Drift>
      </Reveal>

      <div className="mt-12 min-h-[120px] text-center" aria-live="polite">
        {outfit ? (
          <div className="fade-in" key={outfit.name}>
            <Drift as="p" className="caps text-[10px] text-gold">
              Your look
            </Drift>
            <Drift as="p" strength={1.3} className="mt-2 font-script text-[40px] leading-tight text-white">
              {outfit.name}
            </Drift>
            <Drift as="p" className="mx-auto mt-1 max-w-[260px] text-sm text-white/55">
              {outfit.tip}
            </Drift>
          </div>
        ) : (
          <Drift as="p" className="caps pt-8 text-[10px] leading-loose text-white/40">
            {spinning ? "Consulting the fashion gods" : "Tap the disco ball or flick the wheel"}
          </Drift>
        )}
      </div>
    </section>
  );
}
