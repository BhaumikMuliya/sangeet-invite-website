import { EVENT } from "../_lib/event-config";
import { Cassette, Notes, Star, Vinyl } from "./GoldArt";
import { Drift, Float, Heading, Reveal } from "./ui";

/** "Get the vibe": Spotify playlist embed. Set EVENT.spotifyPlaylistId in app/_lib/event-config.ts. */
export function Vibe() {
  return (
    <section id="vibe" className="relative px-8 pb-32 pt-8">
      <Float className="-right-10 top-0" depth={0.7} rotate={14}>
        <Cassette className="w-44" />
      </Float>
      <Float className="-left-16 top-[300px]" depth={0.5}>
        <Vinyl className="spin-slow w-40" />
      </Float>
      <Float className="right-4 top-[520px]" depth={1.3} rotate={-8} delay={-3}>
        <Notes className="w-10" />
      </Float>
      <Float className="left-8 bottom-20" depth={0.9} delay={-1}>
        <Star className="twinkle w-5" />
      </Float>

      <Reveal>
        <Heading kicker="Press play" title={<>Get the vibe<br />of sangeet</>} align="left" />
        <Drift as="p" className="mt-5 max-w-[280px] text-sm leading-relaxed text-white/55">
          Warm up your playlist, your feet and your best thumka before the night.
        </Drift>
      </Reveal>

      {EVENT.spotifyPlaylistId ? (
        <Reveal className="mt-12">
          <Drift strength={0.5}>
            <iframe
              title="Sangeet playlist on Spotify"
              src={`https://open.spotify.com/embed/playlist/${EVENT.spotifyPlaylistId}?utm_source=generator&theme=0`}
              width="100%"
              height="352"
              className="block rounded-xl border-0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </Drift>
        </Reveal>
      ) : null}
    </section>
  );
}
