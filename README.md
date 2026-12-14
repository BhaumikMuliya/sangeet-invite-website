# Sangeet Night invite ✨

A single-page, static Sangeet invitation in a gold-foil and glitter-disco style, with gentle tilt and parallax and a few small games. There's no backend and no image or audio files to host.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static output
```

## Make it yours

Everything is in **`app/_lib/event-config.ts`**:

| What | Where |
| --- | --- |
| Couple, headline, date/time, venue, dress code, hashtag, hosts | `EVENT` |
| 🗺️ Google Maps link | `EVENT.venue.mapsUrl` |
| 🎧 Spotify playlist embed | `EVENT.spotifyPlaylistId` |

The Him/Her outfit lists are in `WARDROBE` at the top of `app/_components/OutfitWheel.tsx`. The drum kit (`DrumKit.tsx`) synthesises its sounds in `app/_lib/audio.ts`, and the tic-tac-toe bot lives in `app/_lib/ttt-bot.ts` (`MISTAKE_RATE` sets how beatable it is).

**Personalised links:** send `https://your-site/?to=Priya` and the invite opens with "Dear Priya".

## How it's built

- All art is inline SVG in `app/_components/GoldArt.tsx`. A shared gold gradient and glitter filter (`<ArtDefs />`) give the foil and glitter look.
- `MotionProvider` writes `--tx`, `--ty` (tilt) and `--sp` (scroll) CSS variables. CSS turns them into GPU transforms (`.parallax`, `.tilt`).
- iOS motion permission is requested from the "Tap to open" screen. Android listens straight away, and desktop uses the mouse.
- Sounds are synthesised with the Web Audio API (`app/_lib/audio.ts`), and confetti is a small canvas engine (`app/_lib/confetti.ts`).
