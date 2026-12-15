// Piezas chicas compartidas: íconos de línea, número que cuenta, aparición al entrar en pantalla.

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type IconName = "plus" | "minus" | "expand" | "close" | "play" | "hand" | "check" | "arrow" | "left" | "right" | "copy" | "whatsapp" | "menu" | "pin" | "clock" | "alert";

const PATHS: Record<IconName, ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  play: <path d="M8 5.5v13l11-6.5z" />,
  hand: <path d="M8 13V6.5a1.5 1.5 0 013 0V12m0-1.5V5a1.5 1.5 0 013 0v6.5m0-4a1.5 1.5 0 013 0V14c0 3.5-2.5 6-6 6h-1c-2.6 0-3.9-1.2-5.2-3.2L5 13.5a1.6 1.6 0 012.6-1.8L8 13" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M5 15V6a1 1 0 011-1h9" /></>,
  whatsapp: <path d="M4.5 19.5l1.2-3.8A8 8 0 1112 20a8 8 0 01-3.9-1z M9 9.5c.3 2.4 2.6 4.8 5.5 5.5l1-1.3-1.8-1-.9.6c-.9-.4-1.7-1.2-2.1-2.1l.6-.9-1-1.8z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>,
  alert: <><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17v.5" /></>,
};

export function Icon({ name, size = 20, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {PATHS[name]}
    </svg>
  );
}

/** Un número que sube hasta su valor cuando aparece en pantalla (sin animación si se pidió menos movimiento). */
export function CountUp({ value, duration = 1.2 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setShown(value); return; }
    const c = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
  }, [inView, value, duration, reduce]);
  return <span ref={ref} aria-label={String(value)}>{shown}</span>;
}

/** Aparece subiendo un poco al entrar en pantalla, una sola vez. Con menos movimiento, solo un fundido. */
export function Reveal({ children, delay = 0, className, as = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "section" | "article" }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y: reduce ? 0 : 18 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </M>
  );
}

export function Badge({ tone, children }: { tone: "client" | "opp" | "muted" | "new"; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
