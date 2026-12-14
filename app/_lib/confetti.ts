"use client";

/** Dependency-free canvas confetti and sparkle bursts. */

const PALETTE = ["#f6e2a6", "#d9b25f", "#b8862f", "#ffffff", "#d8d8e2"];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  shape: 0 | 1 | 2; // rect, circle, star
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  wobble: number;
};

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let raf = 0;
let dpr = 1;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100dvh",
    pointerEvents: "none",
    zIndex: "200",
  });
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  const resize = () => {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  };
  resize();
  window.addEventListener("resize", resize);
}

function star(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.38;
    const a = (i * Math.PI) / 4;
    c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath();
  c.fill();
}

function frame() {
  if (!ctx || !canvas) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const h = window.innerHeight;
  particles = particles.filter((p) => p.life < p.maxLife && p.y < h + 40);
  for (const p of particles) {
    p.life++;
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx + Math.sin(p.life * 0.1 + p.wobble) * 0.4;
    p.y += p.vy;
    p.rot += p.vr;
    const fade = 1 - Math.max(0, (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3));
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 0) {
      ctx.scale(1, Math.cos(p.life * 0.15 + p.wobble));
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    } else if (p.shape === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      star(ctx, p.size / 1.6);
    }
    ctx.restore();
  }
  if (particles.length) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function start() {
  if (!raf) raf = requestAnimationFrame(frame);
}

type BurstOpts = {
  x?: number;
  y?: number;
  count?: number;
  power?: number;
  spread?: number; // radians
  angle?: number; // radians, -PI/2 = up
  colors?: string[];
  shapes?: Particle["shape"][];
  size?: number;
  gravity?: number;
  life?: number;
};

export function burst(o: BurstOpts = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) o.count = Math.ceil((o.count ?? 90) / 2);
  ensureCanvas();
  const {
    x = window.innerWidth / 2,
    y = window.innerHeight / 2,
    count = 90,
    power = 11,
    spread = Math.PI * 2,
    angle = -Math.PI / 2,
    colors = PALETTE,
    shapes = [0, 0, 1, 2],
    size = 9,
    gravity = 0.22,
    life = 140,
  } = o;
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const v = power * (0.45 + Math.random() * 0.75);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      size: size * (0.6 + Math.random() * 0.8),
      color: colors[(Math.random() * colors.length) | 0],
      shape: shapes[(Math.random() * shapes.length) | 0],
      life: 0,
      maxLife: life * (0.7 + Math.random() * 0.5),
      gravity,
      drag: 0.985,
      wobble: Math.random() * 10,
    });
  }
  start();
}

/** Full celebration: two side cannons plus a top shower. */
export function celebrate() {
  if (typeof window === "undefined") return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  burst({ x: 0, y: h * 0.75, angle: -Math.PI / 3, spread: 0.9, count: 70, power: 17 });
  burst({ x: w, y: h * 0.75, angle: (-2 * Math.PI) / 3, spread: 0.9, count: 70, power: 17 });
  window.setTimeout(() => burst({ x: w / 2, y: -10, angle: Math.PI / 2, spread: 2.4, count: 60, power: 4, life: 220 }), 180);
}

/** Small sparkle pop from an element (used by the dhol pads). */
export function sparkleFrom(el: Element, colors?: string[]) {
  const r = el.getBoundingClientRect();
  burst({
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    count: 22,
    power: 7,
    colors,
    shapes: [2, 2, 1],
    size: 10,
    gravity: 0.08,
    life: 55,
  });
}
