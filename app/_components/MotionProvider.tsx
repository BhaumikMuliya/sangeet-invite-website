"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

/**
 * Drives every parallax / tilt effect without React re-renders.
 * Writes three CSS custom properties on <html>, smoothed in one rAF loop:
 *   --tx, --ty : tilt from the gyroscope (phones) or the mouse (desktop), range -1..1
 *   --sp       : scroll progress through the page, range 0..1
 * CSS in globals.css turns them into GPU transforms (.parallax, .tilt, .sheen).
 */

type Mode = "idle" | "mouse" | "gyro" | "denied";
type MotionApi = { mode: Mode; needsPermission: boolean; enable: () => Promise<boolean> };

const MotionContext = createContext<MotionApi>({ mode: "idle", needsPermission: false, enable: async () => false });
export const useMotion = () => useContext(MotionContext);

type PermissionDOE = { requestPermission?: () => Promise<"granted" | "denied"> };
const noop = () => () => {};
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("idle");
  const target = useRef({ x: 0, y: 0, s: 0 });
  const cur = useRef({ x: 0, y: 0, s: 0 });
  const raf = useRef(0);
  const baseBeta = useRef<number | null>(null);
  const gyroOn = useRef(false);

  // iOS 13+ needs an explicit permission prompt triggered by a tap.
  const needsPermission = useSyncExternalStore(
    noop,
    () =>
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as unknown as PermissionDOE).requestPermission === "function",
    () => false,
  );

  const kick = useCallback(() => {
    if (raf.current) return;
    const root = document.documentElement;
    const step = () => {
      const c = cur.current;
      const t = target.current;
      c.x += (t.x - c.x) * 0.12;
      c.y += (t.y - c.y) * 0.12;
      c.s += (t.s - c.s) * 0.18;
      root.style.setProperty("--tx", c.x.toFixed(4));
      root.style.setProperty("--ty", c.y.toFixed(4));
      root.style.setProperty("--sp", c.s.toFixed(4));
      const settled = Math.abs(t.x - c.x) < 0.001 && Math.abs(t.y - c.y) < 0.001 && Math.abs(t.s - c.s) < 0.0005;
      raf.current = settled ? 0 : requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  const onOrient = useCallback(
    (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      if (!gyroOn.current) {
        gyroOn.current = true;
        setMode("gyro");
      }
      if (baseBeta.current == null) baseBeta.current = e.beta;
      // Re-centre slowly so the effect follows how the guest naturally holds the phone.
      baseBeta.current += (e.beta - baseBeta.current) * 0.004;
      target.current.x = clamp(e.gamma / 28);
      target.current.y = clamp((e.beta - baseBeta.current) / 28);
      kick();
    },
    [kick],
  );

  const enable = useCallback(async () => {
    if (typeof DeviceOrientationEvent === "undefined") return false;
    const DOE = DeviceOrientationEvent as unknown as PermissionDOE;
    if (typeof DOE.requestPermission === "function") {
      try {
        const res = await DOE.requestPermission();
        if (res !== "granted") {
          setMode("denied");
          return false;
        }
      } catch {
        setMode("denied");
        return false;
      }
    }
    window.removeEventListener("deviceorientation", onOrient);
    window.addEventListener("deviceorientation", onOrient);
    return true;
  }, [onOrient]);

  useEffect(() => {
    // Always open at the top (the browser would otherwise restore the last scroll spot).
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    /**
     * Per-element scroll position: every [data-float] gets --vy, its parent's
     * distance from the middle of the screen (-1 above … 0 centred … 1 below).
     * Art and text use it in opposite directions (see .parallax / .counter).
     * All rects are read first, then all vars written, to avoid layout thrash.
     */
    let floatRaf = 0;
    const measureFloats = () => {
      floatRaf = 0;
      const els = document.querySelectorAll<HTMLElement>("[data-float]");
      const vh = window.innerHeight;
      const values: number[] = [];
      els.forEach((el) => {
        // layout position (offsetTop ignores transforms, so no feedback loop)
        const op = el.offsetParent as HTMLElement | null;
        const center = (op ? op.getBoundingClientRect().top : 0) + el.offsetTop + el.offsetHeight / 2;
        values.push(Math.max(-1.5, Math.min(1.5, (center - vh / 2) / vh)));
      });
      els.forEach((el, i) => el.style.setProperty("--vy", values[i].toFixed(4)));
    };
    const queueFloats = () => {
      if (!floatRaf) floatRaf = requestAnimationFrame(measureFloats);
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target.current.s = max > 0 ? window.scrollY / max : 0;
      kick();
      queueFloats();
    };
    window.addEventListener("resize", queueFloats);

    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMouse = (e: MouseEvent) => {
      if (gyroOn.current) return;
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      kick();
    };
    const onFirstMouse = () => setMode((m) => (m === "gyro" ? m : "mouse"));

    window.addEventListener("scroll", onScroll, { passive: true });
    if (fine) {
      window.addEventListener("mousemove", onMouse, { passive: true });
      window.addEventListener("mousemove", onFirstMouse, { once: true, passive: true });
    }
    // Android & desktop: no permission needed, listen right away.
    const DOE = typeof DeviceOrientationEvent !== "undefined" ? (DeviceOrientationEvent as unknown as PermissionDOE) : null;
    if (DOE && typeof DOE.requestPermission !== "function") {
      window.addEventListener("deviceorientation", onOrient);
    }
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", queueFloats);
      cancelAnimationFrame(floatRaf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("mousemove", onFirstMouse);
      window.removeEventListener("deviceorientation", onOrient);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [kick, onOrient]);

  const api = useMemo(() => ({ mode, needsPermission, enable }), [mode, needsPermission, enable]);
  return <MotionContext.Provider value={api}>{children}</MotionContext.Provider>;
}
