"use client";

import { EVENT, coupleNames } from "./event-config";
import { type Rsvp, passNumber } from "./rsvp";

/**
 * Draws the guest pass as a 900×1400 PNG on a canvas (no libraries), using
 * the same fonts the page already loaded, then downloads or shares it.
 */

const W = 900;
const H = 1400;
const GOLD = ["#f6e2a6", "#d2a24c", "#fbe7b0", "#b8862f", "#e9c875"];

function family(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v || fallback;
}

function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  GOLD.forEach((c, i) => g.addColorStop(i / (GOLD.length - 1), c));
  return g;
}

/** Text with letter-spacing, drawn char by char (canvas letterSpacing isn't everywhere yet). */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: "center" | "left" | "right" = "center") {
  const chars = [...text];
  const width = chars.reduce((w, c) => w + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
  let cx = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  for (const c of chars) {
    ctx.fillText(c, cx, y);
    cx += ctx.measureText(c).width + spacing;
  }
  ctx.textAlign = prev;
}

/** Shrinks the font until the text fits maxWidth. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, maxWidth: number) {
  let px = start;
  ctx.font = font(px);
  while (px > 20 && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = font(px);
  }
  return px;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  // ctx.roundRect is missing on older iPhones (iOS 15 and earlier): draw the arcs by hand
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

export async function renderPass(r: Rsvp): Promise<Blob> {
  const anton = family("--font-anton", "Impact, sans-serif");
  const dafoe = family("--font-dafoe", "cursive");
  const mont = family("--font-montserrat", "sans-serif");
  // fonts are a nicety: if a browser refuses to load them, draw with fallbacks
  await Promise.all([document.fonts.load(`80px ${anton}`), document.fonts.load(`80px ${dafoe}`), document.fonts.load(`600 24px ${mont}`)]).catch(() => {});
  const ball = await loadImage("/icon.svg").catch(() => null);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";

  // page + card
  ctx.fillStyle = "#0a0a10";
  ctx.fillRect(0, 0, W, H);
  const card = ctx.createLinearGradient(0, 40, 0, H - 40);
  card.addColorStop(0, "#23214a");
  card.addColorStop(0.45, "#121128");
  card.addColorStop(1, "#1a1938");
  roundRect(ctx, 40, 40, W - 80, H - 80, 48);
  ctx.fillStyle = card;
  ctx.fill();

  // ticket notches + perforation
  const perfY = 640;
  ctx.strokeStyle = goldGradient(ctx, 80, 0, W - 80, 0);
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(90, perfY);
  ctx.lineTo(W - 90, perfY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // gold frame
  ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
  ctx.lineWidth = 3;
  roundRect(ctx, 64, 64, W - 128, H - 128, 34);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  roundRect(ctx, 76, 76, W - 152, H - 152, 26);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // ticket notches, cut over the frame
  ctx.fillStyle = "#0a0a10";
  for (const x of [40, W - 40]) {
    ctx.beginPath();
    ctx.arc(x, perfY, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // hanging disco ball
  ctx.strokeStyle = "#c9c9d6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2, 64);
  ctx.lineTo(W / 2, 110);
  ctx.stroke();
  // some browsers (e.g. Firefox) throw when drawing an SVG; the pass is fine without the ball
  if (ball) {
    try {
      ctx.drawImage(ball, W / 2 - 85, 100, 170, 170);
    } catch {
      /* skip the ball */
    }
  }

  // event
  ctx.fillStyle = goldGradient(ctx, 200, 0, 700, 0);
  ctx.font = `600 24px ${mont}`;
  spaced(ctx, "YOU'RE ON THE LIST", W / 2, 330, 8);

  const silver = ctx.createLinearGradient(0, 350, 0, 450);
  silver.addColorStop(0, "#ffffff");
  silver.addColorStop(0.5, "#c9c9d8");
  silver.addColorStop(0.62, "#9c9cb4");
  silver.addColorStop(1, "#f4f4fa");
  ctx.fillStyle = silver;
  ctx.font = `108px ${anton}`;
  spaced(ctx, EVENT.title.join(" ").toUpperCase(), W / 2, 450, 5);

  ctx.font = `68px ${dafoe}`;
  const g = EVENT.couple.groom;
  const b = EVENT.couple.bride;
  const amp = " & ";
  const gw = ctx.measureText(g).width;
  const aw = ctx.measureText(amp).width;
  const bw = ctx.measureText(b).width;
  let x = W / 2 - (gw + aw + bw) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(g, x, 550);
  x += gw;
  ctx.fillStyle = goldGradient(ctx, x, 500, x + aw, 560);
  ctx.fillText(amp, x, 550);
  x += aw;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(b, x, 550);
  ctx.textAlign = "center";

  // guest
  ctx.fillStyle = "rgba(241,220,162,.7)";
  ctx.font = `600 22px ${mont}`;
  spaced(ctx, "GUEST", W / 2, 730, 8);
  ctx.fillStyle = "#ffffff";
  fit(ctx, r.name, (px) => `${px}px ${dafoe}`, 100, 680);
  ctx.fillText(r.name, W / 2, 840);

  // admit + dance floor: a narrow column for the count, the rest for the persona
  const divider = 330;
  const colL = (100 + divider) / 2;
  const colR = (divider + W - 100) / 2;
  ctx.fillStyle = "rgba(241,220,162,.7)";
  ctx.font = `600 20px ${mont}`;
  spaced(ctx, "ADMIT", colL, 935, 7);
  spaced(ctx, "ON THE FLOOR", colR, 935, 7);
  ctx.fillStyle = "#ffffff";
  ctx.font = `80px ${anton}`;
  ctx.fillText(String(r.guests), colL, 1030);
  ctx.fillStyle = goldGradient(ctx, colR - 200, 960, colR + 200, 1030);
  fit(ctx, r.promise, (px) => `600 ${px}px ${mont}`, 40, 400);
  ctx.fillText(r.promise, colR, 1014);
  ctx.strokeStyle = "rgba(217,178,95,.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(divider, 905);
  ctx.lineTo(divider, 1045);
  ctx.stroke();

  // when & where
  ctx.fillStyle = "rgba(255,255,255,.88)";
  ctx.font = `600 22px ${mont}`;
  spaced(ctx, `${EVENT.dayLabel}, ${EVENT.dateLabel}  ·  ${EVENT.timeLabel.replace(" onwards", "")}`.toUpperCase(), W / 2, 1125, 5);
  ctx.fillStyle = "rgba(255,255,255,.7)";
  ctx.font = `600 20px ${mont}`;
  fit(ctx, EVENT.venue.name.toUpperCase(), (px) => `600 ${px}px ${mont}`, 20, 640);
  spaced(ctx, EVENT.venue.name.toUpperCase(), W / 2, 1170, 4);
  ctx.font = `600 20px ${mont}`;
  spaced(ctx, EVENT.venue.city.toUpperCase(), W / 2, 1206, 6);

  // footer
  ctx.fillStyle = goldGradient(ctx, 120, 0, 780, 0);
  ctx.font = `600 18px ${mont}`;
  spaced(ctx, `NO. ${passNumber(r.id)}`, 120, 1290, 5, "left");
  spaced(ctx, EVENT.hashtag.toUpperCase(), W - 120, 1290, 3, "right");

  return canvasToPng(canvas);
}

/** canvas.toBlob, falling back to toDataURL where toBlob is missing or returns nothing. */
async function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  const viaBlob = await new Promise<Blob | null>((res) => {
    try {
      canvas.toBlob((b) => res(b), "image/png");
    } catch {
      res(null);
    }
  });
  if (viaBlob && viaBlob.size > 0) return viaBlob;
  const dataUrl = canvas.toDataURL("image/png");
  const bytes = atob(dataUrl.split(",")[1]);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: "image/png" });
}

/** Phones get the share sheet (→ "Save Image"); everything else downloads a PNG. */
export type PassFile = { blob: Blob; file: File | null; name: string };

/** Draws the pass once and wraps it as a named PNG file, ready to share or download. */
export async function preparePass(r: Rsvp): Promise<PassFile> {
  const blob = await renderPass(r);
  const name = `sangeet-pass-${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "guest"}.png`;
  let file: File | null = null;
  try {
    file = new File([blob], name, { type: "image/png" });
  } catch {
    /* very old browsers: no File constructor, so no sharing, just download / image */
  }
  return { blob, name, file };
}

/**
 * In-app browsers (WhatsApp, Instagram, Facebook, Snapchat, LinkedIn, Line,
 * Android web views) ignore download links, so guests there get the image to
 * long-press and save instead.
 */
export function isInAppBrowser() {
  const ua = navigator.userAgent;
  return /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Snapchat|LinkedInApp|Line\/|; wv\)/i.test(ua);
}

export type SaveResult = "shared" | "downloaded" | "cancelled" | "show-image";

/**
 * Saves a prepared pass. Call it straight from the tap handler, before any
 * other await: phones only allow the share sheet while the tap is "fresh".
 * - phones that can share files: the share sheet (Save Image / Photos)
 * - in-app browsers, or when sharing fails: "show-image" (caller shows it to long-press)
 * - everything else: a normal file download
 */
export async function savePass(p: PassFile): Promise<SaveResult> {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && p.file && navigator.canShare?.({ files: [p.file] })) {
    try {
      await navigator.share({ files: [p.file], title: `${coupleNames} · ${EVENT.title.join(" ")}` });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled"; // closed the share sheet
      return "show-image";
    }
  }
  if (isInAppBrowser() || touch) return "show-image";
  const url = URL.createObjectURL(p.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = p.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
