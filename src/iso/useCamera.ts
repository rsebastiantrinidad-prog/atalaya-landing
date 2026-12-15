// Cámara del barrio: desplazar, acercar y "volar" hasta un punto. Mueve un solo contenedor con transform
// (translate + scale), que el navegador compone sin repintar el SVG en cada cuadro.
//
// Decisiones de uso:
// - La rueda sola sigue haciendo scroll de la página (no secuestramos el scroll). Con Ctrl/⌘ + rueda, zoom.
// - Con el mouse se arrastra siempre. En pantallas táctiles, un dedo hace scroll de la página hasta que se toca
//   "Explorar"; ahí un dedo mueve el barrio y dos dedos hacen zoom.
// - Todo se puede hacer también con botones y teclado (+, -, 0, flechas): arrastrar nunca es obligatorio.

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type Lod = "far" | "mid" | "near";

export interface CameraApi {
  zoomBy: (factor: number) => void;
  pan: (dx: number, dy: number) => void;
  flyTo: (px: number, py: number, scale: number, opts?: { duration?: number }) => Promise<void>;
  reset: () => Promise<void>;
  fitScale: number;
  stop: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Escalas fijas (iguales en celular y en PC): ver una calle y ver un comercio de cerca. */
export const STREET_SCALE = 1.0;
export const SHOP_SCALE = 1.5;

/** Nivel de detalle según la escala real (px por px del lienzo), no según el tamaño de la pantalla. */
export function lodFor(scale: number): Lod {
  if (scale >= 1.15) return "near";
  if (scale >= 0.6) return "mid";
  return "far";
}

/** Paso de un "vuelo": escala geométrica y centro lineal, así el acercamiento se siente parejo. */
export function flightAt(t: number, from: { cx: number; cy: number; s: number }, to: { cx: number; cy: number; s: number }) {
  const s = from.s * Math.pow(to.s / from.s, t);
  return { cx: from.cx + (to.cx - from.cx) * t, cy: from.cy + (to.cy - from.cy) * t, s };
}

export function useCamera(ref: RefObject<HTMLElement | null>, worldRef: RefObject<HTMLElement | null>, sceneW: number, sceneH: number, opts: { touchActive: boolean; onInteract?: () => void; onWheelHint?: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const s = useMotionValue(0.3);
  const [fit, setFit] = useState(0.3);
  const [lod, setLod] = useState<Lod>("far");
  const [moving, setMoving] = useState(false);
  const reduce = useReducedMotion();
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const size = useRef({ w: 1, h: 1 });
  const fitRef = useRef(0.3);
  const homeRef = useRef(0.3);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const bounds = useCallback((scale: number) => {
    const { w, h } = size.current;
    const sw = sceneW * scale, sh = sceneH * scale;
    const mx = w * 0.45, my = h * 0.45; // se puede asomar un poco más allá del borde
    return {
      minX: Math.min(w - sw - mx, (w - sw) / 2), maxX: Math.max(mx, (w - sw) / 2),
      minY: Math.min(h - sh - my, (h - sh) / 2), maxY: Math.max(my, (h - sh) / 2),
    };
  }, [sceneW, sceneH]);

  const set = useCallback((nx: number, ny: number, ns: number) => {
    const fitS = fitRef.current;
    const scale = Math.min(Math.max(ns, fitS * 0.85), Math.max(1.8, fitS * 6));
    const b = bounds(scale);
    const cx = Math.min(Math.max(nx, b.minX), b.maxX), cy = Math.min(Math.max(ny, b.minY), b.maxY);
    x.set(cx);
    y.set(cy);
    s.set(scale);
    // se escribe directo en el DOM: un solo transform por cuadro, sin pasar por React
    const w = worldRef.current;
    if (w) w.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
  }, [bounds, x, y, s, worldRef]);

  // un vuelo interrumpido (por el usuario o por otro vuelo) también se da por terminado
  const settle = useRef<(() => void) | null>(null);
  const stop = useCallback(() => {
    anim.current?.stop();
    anim.current = null;
    settle.current?.();
    settle.current = null;
  }, []);

  const flyTo = useCallback((px: number, py: number, scale: number, o?: { duration?: number }) => {
    stop();
    const { w, h } = size.current;
    const from = { cx: (w / 2 - x.get()) / s.get(), cy: (h / 2 - y.get()) / s.get(), s: s.get() };
    const to = { cx: px, cy: py, s: scale };
    const apply = (t: number) => {
      const f = flightAt(t, from, to);
      set(w / 2 - f.cx * f.s, h / 2 - f.cy * f.s, f.s);
    };
    if (reduce) { apply(1); return Promise.resolve(); }
    setMoving(true);
    return new Promise<void>((resolve) => {
      settle.current = () => { setMoving(false); resolve(); };
      anim.current = animate(0, 1, {
        duration: o?.duration ?? 1.1, ease: EASE, onUpdate: apply,
        onComplete: () => { anim.current = null; settle.current = null; setMoving(false); resolve(); },
      });
    });
  }, [reduce, s, set, stop, x, y]);

  const reset = useCallback(() => flyTo(sceneW / 2, sceneH / 2 - 10, homeRef.current), [flyTo, sceneW, sceneH]);

  const zoomAround = useCallback((factor: number, cx: number, cy: number) => {
    const cur = s.get();
    const fitS = fitRef.current;
    const next = Math.min(Math.max(cur * factor, fitS * 0.85), Math.max(1.8, fitS * 6));
    const k = next / cur;
    set(cx - (cx - x.get()) * k, cy - (cy - y.get()) * k, next);
  }, [s, set, x, y]);

  const zoomBy = useCallback((factor: number) => {
    const { w, h } = size.current;
    const cx = (w / 2 - x.get()) / s.get(), cy = (h / 2 - y.get()) / s.get();
    void flyTo(cx, cy, s.get() * factor, { duration: 0.45 });
  }, [flyTo, s, x, y]);

  const pan = useCallback((dx: number, dy: number) => {
    stop();
    if (reduce) { set(x.get() + dx, y.get() + dy, s.get()); return; }
    const x0 = x.get(), y0 = y.get();
    anim.current = animate(0, 1, { duration: 0.35, ease: EASE, onUpdate: (t) => set(x0 + dx * t, y0 + dy * t, s.get()) });
  }, [reduce, s, set, stop, x, y]);

  // tamaño del contenedor y escala para ver el barrio entero
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const first = size.current.w <= 1;
      size.current = { w: Math.max(r.width, 1), h: Math.max(r.height, 1) };
      const f = Math.min(r.width / sceneW, r.height / sceneH) * 0.98;
      // vista inicial: el barrio entero si entra; en pantallas angostas, que llene el alto y se recorra arrastrando
      const home = Math.max(f, (r.height / sceneH) * 0.8);
      fitRef.current = f;
      homeRef.current = home;
      setFit(f);
      if (first) set((r.width - sceneW * home) / 2, (r.height - sceneH * home) / 2 + 10, home);
      else set(x.get(), y.get(), s.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, sceneW, sceneH, s, set, x, y]);

  useMotionValueEvent(s, "change", (v) => {
    const next = lodFor(v);
    setLod((prev) => (prev === next ? prev : next));
  });

  // gestos: arrastrar, pellizcar y rueda
  const drag = useRef({ moved: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let last: { x: number; y: number; dist: number } | null = null;

    const local = (e: PointerEvent | WheelEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const center = () => {
      const ps = [...pointers.values()];
      const cx = ps.reduce((a, p) => a + p.x, 0) / ps.length, cy = ps.reduce((a, p) => a + p.y, 0) / ps.length;
      const dist = ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
      return { x: cx, y: cy, dist };
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !optsRef.current.touchActive) return;
      if ((e.target as Element).closest("[data-no-pan]")) return;
      pointers.set(e.pointerId, local(e));
      stop();
      last = center();
      drag.current.moved = 0;
      optsRef.current.onInteract?.();
    };
    const move = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, local(e));
      const c = center();
      if (last) {
        const dx = c.x - last.x, dy = c.y - last.y;
        drag.current.moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size > 1 && last.dist > 0 && c.dist > 0) {
          const k = c.dist / last.dist;
          const cur = s.get();
          set(x.get() + dx, y.get() + dy, cur);
          zoomAround(k, c.x, c.y);
        } else {
          set(x.get() + dx, y.get() + dy, s.get());
        }
      }
      last = c;
      // la captura se toma recién cuando hay arrastre: así un toque simple sigue siendo un clic sobre el comercio
      if (drag.current.moved > 4 || pointers.size > 1) {
        el.dataset.dragging = "true";
        if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      }
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      last = pointers.size ? center() : null;
      if (!pointers.size) window.setTimeout(() => { delete el.dataset.dragging; }, 0);
    };
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) { optsRef.current.onWheelHint?.(); return; }
      e.preventDefault();
      stop();
      const p = local(e);
      zoomAround(Math.exp(-e.deltaY * 0.0022), p.x, p.y);
      optsRef.current.onInteract?.();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [ref, s, set, stop, x, y, zoomAround]);

  const api: CameraApi = { zoomBy, pan, flyTo, reset, fitScale: fit, stop };
  return { x, y, s, lod, moving, api, wasDrag: () => (ref.current?.dataset.dragging === "true") };
}
