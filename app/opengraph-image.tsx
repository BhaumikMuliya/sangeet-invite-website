import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { EVENT, coupleNames } from "./_lib/event-config";

/**
 * Link-preview image (WhatsApp, iMessage, Instagram, X…), generated at build
 * time from event-config.ts, so it always matches the invite.
 * Fonts in app/_og are the invite's own (SIL Open Font License).
 */
export const alt = `${EVENT.title.join(" ")} · ${coupleNames} · ${EVENT.dayLabel}, ${EVENT.dateLabel} · ${EVENT.venue.name}, ${EVENT.venue.city}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dir = join(process.cwd(), "app/_og");
const [anton, dafoe, montserrat, ball] = await Promise.all([
  readFile(join(dir, "Anton-Regular.ttf")),
  readFile(join(dir, "MrDafoe-Regular.ttf")),
  readFile(join(dir, "Montserrat-SemiBold.ttf")),
  readFile(join(process.cwd(), "app/icon.svg"), "utf8"),
]);
const ballSrc = `data:image/svg+xml;base64,${Buffer.from(ball).toString("base64")}`;

// [left px, string length, size, opacity] for the hanging disco balls
const BALLS = [
  [70, 40, 120, 1],
  [215, 120, 80, 0.85],
  [905, 90, 96, 0.9],
  [1040, 20, 130, 1],
] as const;

const caps = { fontFamily: "Montserrat", letterSpacing: 7, textTransform: "uppercase" } as const;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at 50% 0%, #26244f 0%, #121128 45%, #0a0a10 100%)",
          color: "white",
          position: "relative",
        }}
      >
        {BALLS.map(([left, string, s, o]) => (
          <div key={left} style={{ position: "absolute", top: 0, left, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
            <div style={{ width: 2, height: string, background: "#c9c9d6" }} />
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
            <img src={ballSrc} width={s} height={s} alt="" style={{ marginTop: -s * 0.19 }} />
          </div>
        ))}

        {/* gold sparkles */}
        {[
          [330, 120, 26],
          [770, 100, 20],
          [150, 470, 18],
          [1060, 450, 24],
        ].map(([l, t, s]) => (
          <div key={l} style={{ position: "absolute", left: l, top: t, display: "flex" }}>
            <svg width={s} height={s} viewBox="0 0 24 24">
              <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#d9b25f" />
            </svg>
          </div>
        ))}

        <div style={{ ...caps, fontSize: 22, color: "rgba(255,255,255,.8)", marginTop: 40 }}>Join us for a</div>
        <div
          style={{
            fontFamily: "Anton",
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: 6,
            textTransform: "uppercase",
            marginTop: 12,
            backgroundImage: "linear-gradient(180deg, #ffffff 0%, #d8d8e2 45%, #9c9cb4 60%, #f4f4fa 100%)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {EVENT.title.join(" ")}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", fontFamily: "Mr Dafoe", fontSize: 84, marginTop: 6 }}>
          <span>{EVENT.couple.groom}</span>
          <span style={{ color: "#d9b25f", margin: "0 22px" }}>&amp;</span>
          <span>{EVENT.couple.bride}</span>
        </div>
        <div style={{ ...caps, display: "flex", alignItems: "center", fontSize: 22, color: "rgba(255,255,255,.88)", marginTop: 18 }}>
          <span>{`${EVENT.dayLabel}, ${EVENT.dateLabel}`}</span>
          <span style={{ color: "#d9b25f", margin: "0 18px" }}>|</span>
          <span>{EVENT.timeLabel.replace(" onwards", "")}</span>
        </div>
        <div style={{ ...caps, fontSize: 18, letterSpacing: 5, color: "#d9b25f", marginTop: 16 }}>{`${EVENT.venue.name}, ${EVENT.venue.city}`}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, weight: 400, style: "normal" },
        { name: "Mr Dafoe", data: dafoe, weight: 400, style: "normal" },
        { name: "Montserrat", data: montserrat, weight: 600, style: "normal" },
      ],
    },
  );
}
