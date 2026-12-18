/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  EVENT CONFIG: edit this file to make the invite yours.            ║
 * ║  Every name, date and link on the site reads from here.            ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

export const EVENT = {
  /**
   * BRIDE'S SIDE: names are listed in display order, so here the bride comes
   * first everywhere (headline, pass, link preview, calendar). The `groom` /
   * `bride` keys only mean "first" / "second" on this branch; keeping the
   * keys unchanged lets fixes from main merge in cleanly.
   */
  couple: {
    groom: "Srushti",
    groomFull: "Srushti Gandhi",
    bride: "Mann",
    brideFull: "Mann Patel",
  },

  title: ["Sangeet", "Night"] as const, // big headline, one word per line
  devanagari: "संगीत संध्या", // small festive accent
  hashtag: "#SrushtiMannKaSangeet",
  hosts: "With love from the Gandhi & Patel families",

  /** ISO strings WITH a timezone offset. Drive the countdown and calendar links. */
  startISO: "2027-01-28T19:00:00+05:30",
  endISO: "2027-01-28T23:30:00+05:30", // used only for calendar entries
  dayLabel: "Thursday",
  dateLabel: "28 January 2027",
  timeLabel: "7:00 PM onwards",

  venue: {
    name: "Auxilium Restaurant & Banquet Hall",
    city: "Vadodara",
    /** 🗺️ GOOGLE MAPS LINK (Google Maps → Share → Copy link) */
    mapsUrl: "https://maps.app.goo.gl/sybdscyrdDNWZvog9",
  },

  dressCode: {
    title: "Move & Glow",
    detail: "Anything which makes you comfortably move your body and make it glow.",
  },

  rsvp: {
    /**
     * 📮 GOOGLE SHEETS: the Apps Script web-app URL (see apps-script/README.md).
     * Set NEXT_PUBLIC_RSVP_ENDPOINT in .env (or in the host's environment
     * settings) to change it; the URL below is this branch's default (the bride's Sheet), used
     * when the variable isn't set, so a deploy never silently loses RSVPs.
     * An empty value runs the form in demo mode: it works but saves nothing.
     */
    endpoint: (process.env.NEXT_PUBLIC_RSVP_ENDPOINT ??
      "https://script.google.com/macros/s/AKfycbyYXUmRgcGEwO6lZE5lMKWmhryf8FiOi4ZoZWTbVvRIwul2aWh7YIWtyfNtXXq8SIlA4g/exec") as string,
    /** After this moment the form closes (ISO with timezone). */
    deadlineISO: "2027-01-15T23:59:00+05:30",
    deadlineLabel: "15 January",
    maxGuests: 6,
  },

  /**
   * 🎧 SPOTIFY: playlist ID from a link like
   * https://open.spotify.com/playlist/37i9dQZF1DX2ktNbDFDPWZ → "37i9dQZF1DX2ktNbDFDPWZ"
   */
  spotifyPlaylistId: "37i9dQZF1DX2ktNbDFDPWZ",
} as const;

export const coupleNames = `${EVENT.couple.groom} & ${EVENT.couple.bride}`;

export function mapsHref() {
  if (EVENT.venue.mapsUrl) return EVENT.venue.mapsUrl;
  const q = encodeURIComponent(`${EVENT.venue.name}, ${EVENT.venue.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
