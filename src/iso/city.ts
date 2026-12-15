// Modelo del barrio isométrico: manzanas, locales, calles y la ubicación de cada comercio de la demo.
// Es un barrio inventado (una maqueta del mercado), no la geografía real de Córdoba.

import { ALL, type Comercio } from "../data/demo";

export const BLOCK = 12;               // lado de una manzana, en unidades del mundo
export const STREET = 4;               // ancho de calle
export const N = 5;                    // manzanas por lado
export const SPAN = N * BLOCK + (N - 1) * STREET;  // 76
export const UNIT = 13;                // px por unidad a escala 1
export const C30 = Math.cos(Math.PI / 6);
export const S30 = 0.5;

// Lienzo del barrio a escala 1 (px).
export const SCENE_W = Math.ceil((SPAN + 8) * 2 * C30 * UNIT);
export const SCENE_H = Math.ceil((SPAN + 8) * UNIT + 150);
const OX = SCENE_W / 2;
const OY = 120;

/** Del mundo (x, y en el suelo; z hacia arriba) a la pantalla, en px a escala 1. */
export function iso(x: number, y: number, z = 0): [number, number] {
  return [OX + (x - y) * C30 * UNIT, OY + (x + y) * S30 * UNIT - z * UNIT];
}

export const pts = (p: [number, number][]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

export type LotKind = "comercio" | "casa" | "deposito" | "plaza";

export interface Lot {
  key: string;
  bi: number; bj: number;            // manzana
  col: number; row: number;          // posición dentro de la manzana
  x: number; y: number; w: number; d: number;
  h: number;
  kind: LotKind;
  comercioId?: number;
  wall: number;                       // variante de color de paredes
  awning: number;                     // variante de toldo
}

export interface Street { id: string; name: string; axis: "x" | "y"; c: number }

// Calles con nombres genéricos, inventados.
export const STREETS: Street[] = [
  { id: "aromos", name: "Calle Los Aromos", axis: "x", c: 14 },
  { id: "comercio", name: "Av. del Comercio", axis: "x", c: 30 },
  { id: "mercado", name: "Calle del Mercado", axis: "x", c: 46 },
  { id: "tipas", name: "Pasaje Las Tipas", axis: "x", c: 62 },
  { id: "talleres", name: "Calle Los Talleres", axis: "y", c: 14 },
  { id: "acacias", name: "Av. Las Acacias", axis: "y", c: 30 },
  { id: "molino", name: "Calle del Molino", axis: "y", c: 46 },
  { id: "ceibos", name: "Calle Los Ceibos", axis: "y", c: 62 },
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const LOT_W = 3.4, LOT_D = 5.0;
const PLAZA = { bi: 2, bj: 2 };   // la manzana del medio es una plaza

function buildLots(): Lot[] {
  const rnd = seeded(11);
  const lots: Lot[] = [];
  for (let bi = 0; bi < N; bi++) {
    for (let bj = 0; bj < N; bj++) {
      const bx = bi * (BLOCK + STREET), by = bj * (BLOCK + STREET);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const plaza = bi === PLAZA.bi && bj === PLAZA.bj;
          lots.push({
            key: `${bi}-${bj}-${col}-${row}`, bi, bj, col, row,
            x: bx + 0.5 + col * 3.8, y: by + 0.5 + row * 5.9, w: LOT_W, d: LOT_D,
            h: 2.3 + rnd() * 1.6,
            kind: plaza ? "plaza" : "casa",
            wall: Math.floor(rnd() * 3), awning: Math.floor(rnd() * 5),
          });
        }
      }
    }
  }
  return lots;
}

/** Cada comercio de la demo va al local libre más cercano a su posición esquemática. */
function placeComercios(lots: Lot[], comercios: Comercio[]): Map<number, Lot> {
  const free = lots.filter((l) => l.kind !== "plaza");
  const byComercio = new Map<number, Lot>();
  for (const c of comercios) {
    const tx = (c.x + 100) / 200 * SPAN, ty = (c.y + 100) / 200 * SPAN;
    let best = -1, bestD = Infinity;
    free.forEach((l, i) => {
      if (l.comercioId !== undefined) return;
      const dx = l.x + l.w / 2 - tx, dy = l.y + l.d / 2 - ty;
      const dd = dx * dx + dy * dy;
      if (dd < bestD) { bestD = dd; best = i; }
    });
    const lot = free[best];
    lot.kind = "comercio";
    lot.comercioId = c.id;
    byComercio.set(c.id, lot);
  }
  // lo que sobra: casas y depósitos
  const rnd = seeded(5);
  for (const l of free) if (l.kind !== "comercio") l.kind = rnd() < .3 ? "deposito" : "casa";
  for (const l of free) if (l.kind === "casa") l.h = Math.min(l.h, 2.6);
  for (const l of free) if (l.kind === "deposito") l.h = 2.2;
  return byComercio;
}

export const LOTS = buildLots();
export const LOT_OF = placeComercios(LOTS, ALL);

/** Punto de la pantalla (escala 1) sobre el techo de un comercio: donde va su marcador. */
export function pinAnchor(id: number): [number, number] {
  const l = LOT_OF.get(id)!;
  return iso(l.x + l.w / 2, l.y + l.d / 2, l.h + 0.3);
}

/** Centro de un tramo de calle, en pantalla. */
export function streetCenter(st: Street): [number, number] {
  return st.axis === "x" ? iso(SPAN / 2, st.c, 0) : iso(st.c, SPAN / 2, 0);
}

/** Comercios con frente sobre una calle (los locales de las manzanas que la bordean), en orden. */
export function comerciosSobre(st: Street): number[] {
  const out: { id: number; pos: number }[] = [];
  for (const l of LOTS) {
    if (l.comercioId === undefined) continue;
    const bx = l.bi * (BLOCK + STREET), by = l.bj * (BLOCK + STREET);
    if (st.axis === "x") {
      const touches = (l.row === 1 && by + BLOCK + STREET / 2 === st.c) || (l.row === 0 && by - STREET / 2 === st.c);
      if (touches) out.push({ id: l.comercioId, pos: l.x });
    } else {
      const touches = (l.col === 2 && bx + BLOCK + STREET / 2 === st.c) || (l.col === 0 && bx - STREET / 2 === st.c);
      if (touches) out.push({ id: l.comercioId, pos: l.y });
    }
  }
  return out.sort((a, b) => a.pos - b.pos).map((o) => o.id);
}
