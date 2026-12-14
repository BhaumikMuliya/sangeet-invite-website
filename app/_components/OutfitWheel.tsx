"use client";

import { useRef, useState } from "react";
import { buzz, playTick, playWin } from "../_lib/audio";
import { celebrate } from "../_lib/confetti";
import { Marigold, Sparkle, Star } from "./GoldArt";
import { Float, Heading, Reveal } from "./ui";

/** Edit freely; the wheel adapts to any number of slices (6–10 looks best). */
const OUTFITS = [
  { name: "Mirror-Work Lehenga", short: "Mirrors", tip: "Catch every light in the room." },
  { name: "Velvet Bandhgala", short: "Velvet", tip: "Jewel tones and sharp shoulders." },
  { name: "Sequin Saree", short: "Sequins", tip: "Drape it, own it, thumka in it." },
  { name: "Indo-Western Cape Set", short: "Cape", tip: "It flows on every spin." },
  { name: "Shimmer Kurta & Sneakers", short: "Kurta", tip: "Comfort on the floor, drip in photos." },
  { name: "Metallic Cocktail Gown", short: "Metallic", tip: "Liquid shine. Walk in slow-mo." },
  { name: "Silk Sharara", short: "Sharara", tip: "Every twirl is a moment." },
  { name: "Bandhani Co-ord", short: "Bandhani", tip: "Desi print, modern cut." },
] as const;

const N = OUTFITS.length;
const SLICE = 360 / N;
const R = 136;
const C = 150;

function polar(deg: number, r: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
}

export function OutfitWheel() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<number | null>(null);
  const pending = useRef<number | null>(null);

  const spin = () => {
    if (spinning) return;
    const pick = Math.floor(Math.random() * N);
    pending.current = pick;
    // bring slice `pick` under the top pointer, plus a few full turns
    const current = ((rotation % 360) + 360) % 360;
    const want = (360 - pick * SLICE) % 360;
    const jitter = (Math.random() - 0.5) * SLICE * 0.6;
    setRotation(rotation + ((want - current + 360) % 360) + 360 * 5 + jitter);
    setSpinning(true);
    setLanded(null);
    buzz(15);
    let t = 0;
    for (let i = 0; i < 30; i++) {
      t += 30 + i * i * 0.28;
      window.setTimeout(() => playTick(2200), t);
    }
  };

  const onEnd = () => {
    if (!spinning) return;
    setSpinning(false);
    setLanded(pending.current);
    playWin();
    buzz(40);
    celebrate();
  };

  const outfit = landed != null ? OUTFITS[landed] : null;

  return (
    <section id="outfit" className="relative px-8 pb-32 pt-8">
      <Float className="right-6 top-0" depth={1}>
        <Marigold className="spin-slow w-12" />
      </Float>
      <Float className="left-4 top-40" depth={0.8} drift={false}>
        <Star className="twinkle w-5" />
      </Float>
      <Float className="right-3 top-[360px]" depth={1.3}>
        <Sparkle className="twinkle w-4" />
      </Float>

      <Reveal>
        <Heading kicker="Still deciding?" title={<>What to<br />wear</>} />
      </Reveal>

      <Reveal className="mt-14">
        <div className="relative mx-auto aspect-square w-full max-w-[290px]">
          {/* pointer */}
          <svg viewBox="0 0 30 26" className="absolute left-1/2 top-[-14px] z-10 w-6 -translate-x-1/2" aria-hidden>
            <path d="M3 3 H27 L15 23 Z" fill="url(#gold)" />
          </svg>

          <div
            className="h-full w-full"
            style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? "transform 4.2s cubic-bezier(.12,.72,.12,1)" : "none" }}
            onTransitionEnd={onEnd}
          >
            <svg viewBox="0 0 300 300" className="h-full w-full">
              <circle cx={C} cy={C} r={R + 8} fill="none" stroke="url(#gold)" strokeWidth="2.5" />
              <circle cx={C} cy={C} r={R} fill="none" stroke="url(#gold)" strokeWidth="1" opacity=".6" />
              {OUTFITS.map((o, i) => {
                const [x, y] = polar(i * SLICE + SLICE / 2, R);
                return (
                  <g key={o.name}>
                    {i % 2 === 0 ? (
                      <path
                        d={`M${C} ${C} L${polar(i * SLICE - SLICE / 2, R).join(" ")} A${R} ${R} 0 0 1 ${polar(i * SLICE + SLICE / 2, R).join(" ")} Z`}
                        fill="#d9b25f"
                        fillOpacity=".08"
                      />
                    ) : null}
                    <line x1={C} y1={C} x2={x} y2={y} stroke="url(#gold)" strokeWidth="1.2" />
                    <g transform={`rotate(${i * SLICE} ${C} ${C})`}>
                      <text
                        x={C}
                        y={40}
                        transform={`rotate(90 ${C} 40)`}
                        dominantBaseline="middle"
                        fontSize="9"
                        fill="#f5f3ee"
                        letterSpacing="2.5"
                        style={{ fontFamily: "var(--font-montserrat)", fontWeight: 600, textTransform: "uppercase" }}
                      >
                        {o.short}
                      </text>
                    </g>
                  </g>
                );
              })}
              {Array.from({ length: N }, (_, i) => {
                const [x, y] = polar(i * SLICE, R + 8);
                return <circle key={i} cx={x} cy={y} r="3" fill="url(#gold)" />;
              })}
            </svg>
          </div>

          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="caps absolute left-1/2 top-1/2 grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-ink text-[10px] text-gold-soft transition hover:bg-gold/10 active:scale-90"
          >
            {spinning ? "···" : "Spin"}
          </button>
        </div>
      </Reveal>

      <div className="mt-12 min-h-[110px] text-center" aria-live="polite">
        {outfit ? (
          <div className="fade-in">
            <p className="caps text-[10px] text-gold">Your look</p>
            <p className="mt-2 font-script text-[40px] leading-tight text-white">{outfit.name}</p>
            <p className="mt-1 text-sm text-white/55">{outfit.tip}</p>
          </div>
        ) : (
          <p className="caps pt-8 text-[10px] text-white/40">{spinning ? "Consulting the fashion gods" : "Tap spin and let fate dress you"}</p>
        )}
      </div>
    </section>
  );
}
