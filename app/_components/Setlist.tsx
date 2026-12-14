import { EVENT, SETLIST } from "../_lib/event-config";
import { Cassette, Notes, Star } from "./GoldArt";
import { Float, Heading, Reveal } from "./ui";

const spotifySearch = (title: string, film: string) => `https://open.spotify.com/search/${encodeURIComponent(`${title} ${film}`)}`;

export function Setlist() {
  return (
    <section id="setlist" className="relative px-8 pb-32 pt-8">
      <Float className="-right-10 top-0" depth={0.6} rotate={14} drift={false}>
        <Cassette className="w-44 opacity-90" />
      </Float>
      <Float className="left-[55%] top-[300px]" depth={1.1} rotate={-8} delay={-3}>
        <Notes className="w-10" />
      </Float>
      <Float className="right-6 bottom-36" depth={0.8} drift={false}>
        <Star className="twinkle w-5" />
      </Float>

      <Reveal>
        <Heading kicker="Side A" title={<>On the<br />playlist</>} align="left" />
      </Reveal>

      {EVENT.spotifyPlaylistId ? (
        <Reveal className="mt-12">
          {/* 🎧 Spotify embed: set EVENT.spotifyPlaylistId in app/_lib/event-config.ts */}
          <iframe
            title="Sangeet playlist on Spotify"
            src={`https://open.spotify.com/embed/playlist/${EVENT.spotifyPlaylistId}?utm_source=generator&theme=0`}
            className="h-[352px] w-full rounded-xl border-0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </Reveal>
      ) : null}

      <ol className="mt-14 space-y-7">
        {SETLIST.map((s, i) => (
          <li key={s.title} className={i % 2 ? "pl-10" : ""}>
            <Reveal delay={i * 40}>
              <a href={spotifySearch(s.title, s.film)} target="_blank" rel="noopener noreferrer" className="group flex items-baseline gap-4">
                <span className="w-6 font-display text-lg text-gold">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="caps block text-[12px] text-white transition group-hover:text-gold-soft">{s.title}</span>
                  <span className="mt-1 block text-xs italic text-white/45">{s.film}</span>
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="caps mt-12 text-[9px] text-white/35">Tap a song to play it on Spotify</p>
    </section>
  );
}
