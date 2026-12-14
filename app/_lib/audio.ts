"use client";

/**
 * Every sound on the site is synthesised live with the Web Audio API,
 * so there are no audio files to host or break.
 */

type Engine = { ctx: AudioContext; out: GainNode; noise: AudioBuffer };
let engine: Engine | null = null;

export function getAudio(): Engine | null {
  if (typeof window === "undefined") return null;
  if (!engine) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 6;
    const out = ctx.createGain();
    out.gain.value = 0.85;
    out.connect(comp).connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    engine = { ctx, out, noise };
  }
  if (engine.ctx.state === "suspended") void engine.ctx.resume();
  return engine;
}

/** Call from the first tap so iOS lets audio play later. */
export function unlockAudio() {
  const e = getAudio();
  if (!e) return;
  const src = e.ctx.createBufferSource();
  src.buffer = e.ctx.createBuffer(1, 1, 22050);
  src.connect(e.out);
  src.start();
}

function env(e: Engine, t: number, peak: number, attack: number, decay: number) {
  const g = e.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

function noiseBurst(e: Engine, t: number, dur: number, filter: BiquadFilterType, freq: number, q: number, peak: number) {
  const src = e.ctx.createBufferSource();
  src.buffer = e.noise;
  const f = e.ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = env(e, t, peak, 0.002, dur);
  src.connect(f).connect(g).connect(e.out);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dur + 0.05);
}

/* ── Dhol voices ─────────────────────────────────────── */

/** Bass side of the dhol ("dagga"). */
export function dagga(t?: number, vel = 1) {
  const e = getAudio();
  if (!e) return;
  const at = t ?? e.ctx.currentTime;
  const o = e.ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(150, at);
  o.frequency.exponentialRampToValueAtTime(52, at + 0.28);
  o.connect(env(e, at, 0.95 * vel, 0.004, 0.42)).connect(e.out);
  o.start(at);
  o.stop(at + 0.5);
  noiseBurst(e, at, 0.06, "lowpass", 420, 0.7, 0.5 * vel);
}

/** Treble side of the dhol ("tilli"). */
export function tilli(t?: number, vel = 1) {
  const e = getAudio();
  if (!e) return;
  const at = t ?? e.ctx.currentTime;
  noiseBurst(e, at, 0.08, "bandpass", 2600, 1.4, 0.55 * vel);
  const o = e.ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(460, at);
  o.frequency.exponentialRampToValueAtTime(380, at + 0.1);
  o.connect(env(e, at, 0.25 * vel, 0.002, 0.11)).connect(e.out);
  o.start(at);
  o.stop(at + 0.15);
}

/** A quick bhangra phrase. */
export function playDhol() {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime + 0.01;
  const s = 0.115;
  dagga(t);
  tilli(t, 0.7);
  tilli(t + s * 1.5, 0.8);
  tilli(t + s * 2, 0.6);
  dagga(t + s * 3, 0.8);
  tilli(t + s * 4, 0.9);
  dagga(t + s * 5, 1);
  tilli(t + s * 5, 0.6);
}

/* ── DJ airhorn ──────────────────────────────────────── */
export function playAirhorn() {
  const e = getAudio();
  if (!e) return;
  const t0 = e.ctx.currentTime + 0.01;
  const blasts: [number, number][] = [
    [0, 0.12],
    [0.17, 0.12],
    [0.34, 0.6],
  ];
  for (const [start, len] of blasts) {
    const t = t0 + start;
    const lp = e.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2800;
    const g = e.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
    g.gain.setValueAtTime(0.22, t + len - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.06);
    lp.connect(g).connect(e.out);
    for (const [f, d] of [
      [392, -8],
      [392, 9],
      [494, 0],
      [588, 4],
    ]) {
      const o = e.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      if (len > 0.3) o.frequency.linearRampToValueAtTime(f * 0.94, t + len);
      o.detune.value = d;
      o.connect(lp);
      o.start(t);
      o.stop(t + len + 0.1);
    }
  }
}

/* ── Bass drop ───────────────────────────────────────── */
function distortion(e: Engine, amount: number) {
  const ws = e.ctx.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  ws.curve = curve;
  return ws;
}

export function playBassDrop() {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime + 0.01;
  // laser "pew" sweep
  const p = e.ctx.createOscillator();
  p.type = "square";
  p.frequency.setValueAtTime(1400, t);
  p.frequency.exponentialRampToValueAtTime(70, t + 0.32);
  p.connect(env(e, t, 0.12, 0.005, 0.3)).connect(e.out);
  p.start(t);
  p.stop(t + 0.4);
  // 808 boom
  const b = e.ctx.createOscillator();
  b.type = "sine";
  const bt = t + 0.3;
  b.frequency.setValueAtTime(190, bt);
  b.frequency.exponentialRampToValueAtTime(34, bt + 1.2);
  const d = distortion(e, 30);
  b.connect(d).connect(env(e, bt, 0.9, 0.01, 1.5)).connect(e.out);
  b.start(bt);
  b.stop(bt + 1.7);
  noiseBurst(e, bt, 0.25, "lowpass", 200, 0.8, 0.6);
}

/* ── Clap ────────────────────────────────────────────── */
export function playClap() {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime + 0.01;
  [0, 0.011, 0.023].forEach((o) => noiseBurst(e, t + o, 0.02, "bandpass", 1150, 0.9, 0.9));
  noiseBurst(e, t + 0.034, 0.2, "bandpass", 1150, 0.8, 0.8);
}

/* ── UI sounds ───────────────────────────────────────── */
export function playTick(pitch = 1800) {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime;
  const o = e.ctx.createOscillator();
  o.type = "square";
  o.frequency.value = pitch;
  o.connect(env(e, t, 0.05, 0.001, 0.025)).connect(e.out);
  o.start(t);
  o.stop(t + 0.05);
}

export function playWin() {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime + 0.01;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    const o = e.ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    o.connect(env(e, t + i * 0.075, 0.18, 0.005, 0.35)).connect(e.out);
    o.start(t + i * 0.075);
    o.stop(t + i * 0.075 + 0.45);
  });
}

export function playWhoosh() {
  const e = getAudio();
  if (!e) return;
  const t = e.ctx.currentTime;
  const src = e.ctx.createBufferSource();
  src.buffer = e.noise;
  const f = e.ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 2;
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(5000, t + 0.45);
  src.connect(f).connect(env(e, t, 0.5, 0.2, 0.35)).connect(e.out);
  src.start(t);
  src.stop(t + 0.6);
  dagga(t + 0.45, 1);
}

export function buzz(ms = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      /* ignore */
    }
  }
}
