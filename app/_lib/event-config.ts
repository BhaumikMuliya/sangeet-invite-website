/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  EVENT CONFIG: edit this file to make the invite yours.            ║
 * ║  Every name, date and link on the site reads from here.            ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

export const EVENT = {
  couple: {
    bride: "Aanya", // ← [Bride name]
    groom: "Kabir", // ← [Groom name]
  },

  title: ["Sangeet", "Night"] as const, // ← big headline, one word per line
  devanagari: "संगीत संध्या", // small festive accent
  hashtag: "#AanyaKabirKaSangeet",
  hosts: "With love from the Sharma & Mehra families",

  /** ISO strings WITH a timezone offset. Drive the countdown and calendar links. */
  startISO: "2027-02-13T19:30:00+05:30", // ← [Date & time]
  endISO: "2027-02-14T01:30:00+05:30",
  dayLabel: "Saturday",
  dateLabel: "13 February 2027",
  timeLabel: "7:30 PM onwards",

  venue: {
    name: "The Neon Courtyard", // ← [Venue name]
    area: "Amer Road",
    city: "Jaipur", // ← [City]
    /**
     * 🗺️ GOOGLE MAPS LINK: paste your venue's share link here
     * (Google Maps → Share → Copy link), e.g. "https://maps.app.goo.gl/xxxx".
     * Left empty, a Maps search for name + city is used instead.
     */
    mapsUrl: "",
  },

  dressCode: {
    title: "Sparkle & Shine", // ← [Dress code]
    detail: "Indo-western glam. Sequins encouraged, sneakers forgiven.",
  },

  /**
   * 🎧 SPOTIFY: paste a playlist ID to show Spotify's embedded player.
   * From https://open.spotify.com/playlist/37i9dQZF1DX0XUfTFmNBRM
   * the ID is "37i9dQZF1DX0XUfTFmNBRM". Left empty, only the setlist shows.
   */
  spotifyPlaylistId: "",
} as const;

/** The setlist. Each track links to a Spotify search, so no IDs are needed. */
export const SETLIST = [
  { title: "London Thumakda", film: "Queen" },
  { title: "Gallan Goodiyaan", film: "Dil Dhadakne Do" },
  { title: "Kala Chashma", film: "Baar Baar Dekho" },
  { title: "Badtameez Dil", film: "Yeh Jawaani Hai Deewani" },
  { title: "Nagada Sang Dhol", film: "Ram-Leela" },
  { title: "Desi Girl", film: "Dostana" },
  { title: "Mauja Hi Mauja", film: "Jab We Met" },
  { title: "Bole Chudiyan", film: "Kabhi Khushi Kabhie Gham" },
] as const;

export const coupleNames = `${EVENT.couple.bride} & ${EVENT.couple.groom}`;

export function mapsHref() {
  if (EVENT.venue.mapsUrl) return EVENT.venue.mapsUrl;
  const q = encodeURIComponent(`${EVENT.venue.name}, ${EVENT.venue.area}, ${EVENT.venue.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
