import { Cassette, GlitterBall, Notes, Sparkle, Star, Vinyl } from "./GoldArt";

/**
 * Fixed, static full-screen backdrop: deep night with a few gold stars.
 * Larger line art only appears on wide screens, around the centred invite.
 */

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
const rnd = seeded(1302);
const DOTS = Array.from({ length: 26 }, () => ({
  left: rnd() * 100,
  top: rnd() * 100,
  size: 6 + rnd() * 10,
  delay: -rnd() * 4,
  star: rnd() > 0.55,
}));

export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#1d1c40_0%,#0a0a10_60%)]" />

      {DOTS.map((d, i) => (
        <span key={i} className="twinkle soft absolute" style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s` }}>
          {d.star ? <Star filled className="h-full w-full" /> : <Sparkle className="h-full w-full" />}
        </span>
      ))}

      {/* desktop-only pieces flanking the invite */}
      <div className="hidden lg:block">
        <div className="parallax-fixed absolute left-[6vw] top-0" style={{ ["--d" as string]: 0.4 }}>
          <div className="swing">
            <GlitterBall string={160} className="w-28" />
          </div>
        </div>
        <div className="parallax-fixed absolute left-[16vw] top-0" style={{ ["--d" as string]: 0.6 }}>
          <div className="swing" style={{ animationDelay: "-2s" }}>
            <GlitterBall string={60} className="w-16" />
          </div>
        </div>
        <div className="parallax-fixed absolute right-[8vw] top-0" style={{ ["--d" as string]: 0.5 }}>
          <div className="swing" style={{ animationDelay: "-1s" }}>
            <GlitterBall string={110} className="w-24" />
          </div>
        </div>
        <div className="parallax-fixed absolute -left-16 bottom-[8vh]" style={{ ["--d" as string]: 0.3 }}>
          <Vinyl className="spin-slow soft w-72" />
        </div>
        <div className="parallax-fixed absolute bottom-[10vh] right-[5vw] rotate-[-18deg]" style={{ ["--d" as string]: 0.5 }}>
          <Cassette className="soft w-64" />
        </div>
        <div className="parallax-fixed absolute left-[22vw] top-[52vh]" style={{ ["--d" as string]: 0.8 }}>
          <Notes className="soft w-14 -rotate-12" />
        </div>
        <div className="parallax-fixed absolute right-[20vw] top-[40vh]" style={{ ["--d" as string]: 0.7 }}>
          <Notes className="soft w-12 rotate-12" />
        </div>
      </div>
    </div>
  );
}
