// Estado compartido de la página: la ficha abierta en la demo, la pestaña y el tablero de seguimiento.
// El barrio del inicio y la demo hablan de los mismos comercios: "Ver su ficha en la demo" abre la misma ficha.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { BOARD_INICIAL, COLS, TOP, type Tarjeta } from "./data/demo";

export type Tab = "terr" | "visit" | "ab" | "seg" | "rubro";

interface DemoState {
  tab: Tab;
  setTab: (t: Tab) => void;
  sel: number;
  select: (id: number) => void;
  openInDemo: (id: number) => void;
  board: Tarjeta[];
  addToBoard: (id: number) => void;
  moveCard: (id: number, delta: -1 | 1) => void;
}

const Ctx = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>("terr");
  const [sel, setSel] = useState<number>(TOP[0].id);
  const [board, setBoard] = useState<Tarjeta[]>(() => BOARD_INICIAL.map((b) => ({ ...b })));

  const openInDemo = useCallback((id: number) => {
    setSel(id);
    setTab("terr");
    requestAnimationFrame(() => document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);

  const addToBoard = useCallback((id: number) => {
    setBoard((b) => (b.some((x) => x.id === id) ? b : [...b, { id, col: 0, note: "Agregado desde el radar", late: false }]));
  }, []);

  const moveCard = useCallback((id: number, delta: -1 | 1) => {
    setBoard((b) => b.map((x) => (x.id === id ? { ...x, col: Math.max(0, Math.min(COLS.length - 1, x.col + delta)), late: false } : x)));
  }, []);

  const value = useMemo(() => ({ tab, setTab, sel, select: setSel, openInDemo, board, addToBoard, moveCard }), [tab, sel, openInDemo, board, addToBoard, moveCard]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo fuera de DemoProvider");
  return v;
}
