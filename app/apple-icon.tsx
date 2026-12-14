import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Home-screen icon for iPhone: the favicon's disco ball on the invite's night blue. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const ball = await readFile(join(process.cwd(), "app/icon.svg"), "utf8");
const src = `data:image/svg+xml;base64,${Buffer.from(ball).toString("base64")}`;

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 30%, #26244f, #0a0a10)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        <img src={src} width={150} height={150} alt="" />
      </div>
    ),
    size,
  );
}
