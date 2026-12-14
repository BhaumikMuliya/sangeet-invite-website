import { Backdrop } from "./_components/Backdrop";
import { EntryGate } from "./_components/Chrome";
import { Details } from "./_components/Details";
import { DrumKit } from "./_components/DrumKit";
import { ArtDefs, GlitterBall, Marigold, Sparkle } from "./_components/GoldArt";
import { Hero } from "./_components/Hero";
import { MotionProvider } from "./_components/MotionProvider";
import { OutfitWheel } from "./_components/OutfitWheel";
import { TicTacToe } from "./_components/TicTacToe";
import { Vibe } from "./_components/Vibe";
import { Drift, Float, Reveal } from "./_components/ui";
import { EVENT } from "./_lib/event-config";

export default function Home() {
  return (
    <MotionProvider>
      <ArtDefs />
      <Backdrop />

      {/* Full-width on phones; a ~430px printed-card look on desktop */}
      <main className="card-frame relative z-10 mx-auto min-h-dvh w-full max-w-[430px] overflow-clip bg-[linear-gradient(180deg,#14132c_0%,#0a0a10_28%,#0a0a10_75%,#14132c_100%)] md:my-10 md:rounded-[28px]">
        <Hero />
        <Details />
        <OutfitWheel />
        <DrumKit />
        <TicTacToe />
        <Vibe />

        <footer className="relative overflow-hidden px-8 pb-20 pt-16 text-center">
          <Float className="left-8 top-0" depth={0.6} sharp>
            <div className="swing">
              <GlitterBall string={30} className="w-12" />
            </div>
          </Float>
          <Float className="right-10 top-10" depth={1}>
            <Sparkle className="twinkle w-5" />
          </Float>
          <Reveal>
            <Drift>
              <Marigold className="spin-slow soft mx-auto w-10" />
            </Drift>
            <Drift as="p" className="caps mt-10 text-[10px] text-white/60">
              See you there
            </Drift>
            <p className="mt-3 whitespace-nowrap font-script text-[46px] leading-tight text-white">
              <Drift as="span" strength={1.3}>
                {EVENT.couple.groom}
              </Drift>{" "}
              <Drift as="span" strength={1.8} className="gold-text px-1">
                &amp;
              </Drift>{" "}
              <Drift as="span" strength={1.3}>
                {EVENT.couple.bride}
              </Drift>
            </p>
            <Drift as="p" className="caps mt-3 text-[10px] text-white/45">
              {EVENT.couple.groomFull} · {EVENT.couple.brideFull}
            </Drift>
            <Drift as="p" className="mt-6 text-sm text-white/50">
              {EVENT.hosts}
            </Drift>
            <Drift as="p" className="caps mt-12 text-[9px] text-gold">
              {EVENT.hashtag}
            </Drift>
          </Reveal>
        </footer>
      </main>

      <EntryGate />
    </MotionProvider>
  );
}
