"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

/**
 * Drives every float/tilt effect without React re-renders, in one rAF loop.
 *
 * Elements opt in with data-float:
 *   "art"   decorations: follow tilt and scroll, scaled by data-depth
 *   "text"  text/UI groups: drift the opposite way, a little
 *   "fixed" fixed backdrop pieces: follow tilt and overall page scroll
 *   "tilt"  a gentle 3D tilt (hero disco balls)
 *
 * Transforms are written straight onto those elements, and only for the ones
 * near the viewport. (Writing CSS variables on <html> instead made the
 * browser restyle the whole page every frame.)
 */

type Kind = "art" | "text" | "fixed" | "tilt";
type Item = { el: HTMLElement; kind: Kind; depth: number; center: number; last: string };

type Mode = "idle" | "mouse" | "gyro" | "denied";
type MotionApi = { mode: Mode; needsPermission: boolean; enable: () => Promise<boolean> };

const MotionContext = createContext<MotionApi>({ mode: "idle", needsPermission: false, enable: async () => false });
export const useMotion = () => useContext(MotionContext);

type PermissionDOE = { requestPermission?: () => Promise<"granted" | "denied"> };
const noop = () => () => {};
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("idle");
  const target = useRef({ x: 0, y: 0 });
  const cur = useRef({ x: 0, y: 0 });
  const items = useRef<Item[]>([]);
  const view = useRef({ vh: 800, max: 1, amp: 1 });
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

  /** Apply transforms for the current tilt + scroll. */
  const render = useCallback(() => {
    const { x, y } = cur.current;
    const { vh, max, amp } = view.current;
    const sy = window.scrollY;
    const sp = max > 0 ? sy / max : 0;
    for (const it of items.current) {
      let t: string;
      if (it.kind === "fixed") {
        const d = it.depth * amp;
        t = `translate3d(${(x * d * 34).toFixed(1)}px,${(y * d * 34 - sp * d * 160).toFixed(1)}px,0)`;
      } else {
        // -1 above the screen centre … 0 centred … 1 below; skip things well off screen
        // (tilt items are exempt: they can live in fixed overlays like the guest pass)
        const vy = (it.center - sy - vh / 2) / vh;
        if (it.kind !== "tilt" && (vy < -1.4 || vy > 1.4)) continue;
        if (it.kind === "art") {
          const d = it.depth * amp;
          t = `translate3d(${(x * d * 34).toFixed(1)}px,${(y * d * 34 + vy * d * 90).toFixed(1)}px,0)`;
        } else if (it.kind === "text") {
          t = `translate3d(${(-x * amp * 10).toFixed(1)}px,${(-y * amp * 10 - vy * amp * 22).toFixed(1)}px,0)`;
        } else {
          t = `perspective(1200px) rotateX(${(-y * amp * 5).toFixed(2)}deg) rotateY(${(x * amp * 6).toFixed(2)}deg)`;
        }
      }
      if (t !== it.last) {
        it.el.style.transform = t;
        it.last = t;
      }
    }
  }, []);

  const kick = useCallback(() => {
    if (raf.current) return;
    const step = () => {
      const c = cur.current;
      const t = target.current;
      c.x += (t.x - c.x) * 0.12;
      c.y += (t.y - c.y) * 0.12;
      render();
      const settled = Math.abs(t.x - c.x) < 0.002 && Math.abs(t.y - c.y) < 0.002;
      raf.current = settled ? 0 : requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [render]);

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

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** Find every [data-float] and cache its layout position (offsetTop ignores transforms). */
    const collect = () => {
      const els = document.querySelectorAll<HTMLElement>("[data-float]");
      const prev = new Map(items.current.map((it) => [it.el, it.last]));
      items.current = Array.from(els, (el) => {
        let top = 0;
        for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
        return {
          el,
          kind: (el.dataset.float as Kind) || "text",
          depth: Number(el.dataset.depth ?? 1),
          center: top + el.offsetHeight / 2,
          last: prev.get(el) ?? "",
        };
      });
      view.current.vh = window.innerHeight;
      view.current.max = document.documentElement.scrollHeight - window.innerHeight;
      view.current.amp = reduce.matches ? 0.5 : 1;
      render();
    };

    // re-measure after layout changes (resize, content appearing), batched
    let measureTimer = 0;
    const queueCollect = () => {
      window.clearTimeout(measureTimer);
      measureTimer = window.setTimeout(collect, 150);
    };
    const ro = new ResizeObserver(queueCollect);
    ro.observe(document.body);
    const mo = new MutationObserver((list) => {
      if (list.some((m) => Array.from(m.addedNodes).some((n) => n instanceof HTMLElement && (n.dataset.float || n.querySelector("[data-float]"))))) queueCollect();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const onScroll = () => kick();
    window.addEventListener("resize", queueCollect);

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
    collect();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", queueCollect);
      window.clearTimeout(measureTimer);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("mousemove", onFirstMouse);
      window.removeEventListener("deviceorientation", onOrient);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [kick, onOrient, render]);

  const api = useMemo(() => ({ mode, needsPermission, enable }), [mode, needsPermission, enable]);
  return <MotionContext.Provider value={api}>{children}</MotionContext.Provider>;
}
