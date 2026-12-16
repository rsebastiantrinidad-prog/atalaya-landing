// Dibujo del barrio isométrico en SVG. Todo se arma una vez (es estático); lo que cambia con el zoom
// (detalles, nombres de calles, personas) se muestra u oculta por CSS según el nivel de detalle del contenedor
// (`data-lod` = far | mid | near), sin volver a renderizar.

import { memo, useMemo, type ReactElement } from "react";

import { BY_ID, DIC, type Comercio } from "../data/demo";
import { BLOCK, LOTS, N, SCENE_H, SCENE_W, SPAN, STREET, STREETS, iso, pinAnchor, pts, type Lot, type Street } from "./city";

const C = {
  street: "#5E8580", lane: "#F4F1EA",
  walk: "#ECE6D8", walkSide: "#CFC5B0",
  walls: [
    { left: "#FFFFFF", right: "#E4DED2", roof: "#E9E4D8" },
    { left: "#F6F1E7", right: "#DED4C1", roof: "#EFE3D3" },
    { left: "#EEF2F5", right: "#D3DCE4", roof: "#DDE5EA" },
  ],
  awnings: ["#C9846A", "#8AAAC2", "#8FA89A", "#9C8AA0", "#B79D7A"],
  houseRoof: ["#B8907A", "#9EADB8", "#A99A86"],
  depot: { left: "#E7ECEF", right: "#C9D3DA", roof: "#DCE3E8", door: "#9AAAB6" },
  empty: { left: "#E6E3DC", right: "#CDC8BE", roof: "#E2DED5", shutter: "#A8ADB2" },
  grass: "#BBD0B6", grassSide: "#9DB596",
  leaf: ["#7FA88A", "#6E9A7C", "#8DB494"], trunk: "#8A6E58",
  door: "#6F8796", window: "#C9D8E2", ink: "#243B53",
};

type El = ReactElement;
const P = (x: number, y: number, z: number) => iso(x, y, z);

function poly(key: string, p: [number, number][], fill: string, cls?: string, extra?: Record<string, string | number>) {
  return <polygon key={key} points={pts(p)} fill={fill} className={cls} {...extra} />;
}

/** Caja: cara izquierda (frente, y+d), cara derecha (x+w) y techo. */
function box(k: string, x: number, y: number, w: number, d: number, h: number, left: string, right: string, top: string, z0 = 0): El[] {
  return [
    poly(`${k}l`, [P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], left),
    poly(`${k}r`, [P(x + w, y, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x + w, y, z0 + h)], right),
    poly(`${k}t`, [P(x, y, z0 + h), P(x + w, y, z0 + h), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], top),
  ];
}

function tree(k: string, x: number, y: number, i: number): El {
  const [bx, by] = P(x, y, 0);
  const leaf = C.leaf[i % C.leaf.length];
  return (
    <g key={k} className="lod-mid">
      <ellipse cx={bx} cy={by} rx={9} ry={4.5} fill="#243B53" opacity={0.12} />
      <rect x={bx - 1.8} y={by - 14} width={3.6} height={14} rx={1.5} fill={C.trunk} />
      <circle cx={bx} cy={by - 22} r={11} fill={leaf} />
      <circle cx={bx - 4} cy={by - 26} r={5} fill="#FFFFFF" opacity={0.18} />
    </g>
  );
}

function person(k: string, x: number, y: number, tint: string): El {
  const [bx, by] = P(x, y, 0);
  return (
    <g key={k} className="lod-near">
      <ellipse cx={bx} cy={by} rx={4.5} ry={2.2} fill="#243B53" opacity={0.18} />
      <rect x={bx - 3.2} y={by - 15} width={6.4} height={12} rx={3.2} fill={tint} />
      <circle cx={bx} cy={by - 18.5} r={3.4} fill="#E8C9AE" />
    </g>
  );
}

function comercioShape(l: Lot, c: Comercio | undefined): El[] {
  const k = l.key;
  const vacio = !!c?.baja;           // en diciembre ya no figura: local cerrado
  const w = vacio ? C.empty : C.walls[l.wall];
  const out = box(k, l.x, l.y, l.w, l.d, l.h, w.left, w.right, w.roof);
  const fy = l.y + l.d;
  const z = l.h * 0.58;
  // vidriera y puerta (o persiana baja)
  out.push(poly(`${k}v`, [P(l.x + 0.35, fy, 0.25), P(l.x + l.w - 0.35, fy, 0.25), P(l.x + l.w - 0.35, fy, z - 0.15), P(l.x + 0.35, fy, z - 0.15)],
    vacio ? C.empty.shutter : C.window));
  if (vacio) {
    for (let i = 1; i < 5; i++) {
      const zz = 0.25 + (z - 0.4) * i / 5;
      const [a, b] = P(l.x + 0.35, fy, zz), [cc, d] = P(l.x + l.w - 0.35, fy, zz);
      out.push(<line key={`${k}s${i}`} x1={a} y1={b} x2={cc} y2={d} stroke="#8E959B" strokeWidth={1} className="lod-near" />);
    }
    return out;
  }
  out.push(poly(`${k}d`, [P(l.x + l.w * 0.4, fy, 0), P(l.x + l.w * 0.62, fy, 0), P(l.x + l.w * 0.62, fy, z - 0.35), P(l.x + l.w * 0.4, fy, z - 0.35)], C.door));
  // toldo
  const aw = C.awnings[l.awning];
  out.push(poly(`${k}a`, [P(l.x + 0.15, fy, z + 0.75), P(l.x + l.w - 0.15, fy, z + 0.75), P(l.x + l.w - 0.15, fy + 0.95, z), P(l.x + 0.15, fy + 0.95, z)], aw));
  out.push(poly(`${k}a2`, [P(l.x + 0.15, fy + 0.95, z), P(l.x + l.w - 0.15, fy + 0.95, z), P(l.x + l.w - 0.15, fy + 0.95, z - 0.3), P(l.x + 0.15, fy + 0.95, z - 0.3)], aw, undefined, { opacity: 0.8 }));
  // cartel sin texto y ventanas laterales: solo de cerca
  out.push(poly(`${k}c`, [P(l.x + 0.5, fy, z + 1.05), P(l.x + l.w - 0.5, fy, z + 1.05), P(l.x + l.w - 0.5, fy, z + 1.55), P(l.x + 0.5, fy, z + 1.55)], "#FFFFFF", "lod-near", { opacity: 0.9 }));
  for (let i = 0; i < 2; i++) {
    const y0 = l.y + 0.8 + i * 2.1;
    out.push(poly(`${k}w${i}`, [P(l.x + l.w, y0, z), P(l.x + l.w, y0 + 1.2, z), P(l.x + l.w, y0 + 1.2, z + 0.9), P(l.x + l.w, y0, z + 0.9)], C.window, "lod-near", { opacity: 0.85 }));
  }
  return out;
}

function houseShape(l: Lot): El[] {
  const k = l.key;
  const w = C.walls[(l.wall + 1) % 3];
  const out = box(k, l.x + 0.2, l.y + 0.3, l.w - 0.4, l.d - 0.6, l.h, w.left, w.right, w.roof);
  // techo a dos aguas
  const x0 = l.x + 0.1, x1 = l.x + l.w - 0.1, y0 = l.y + 0.2, y1 = l.y + l.d - 0.2, h = l.h, rid = l.h + 1.1, ym = (y0 + y1) / 2;
  const roof = C.houseRoof[l.wall];
  out.push(poly(`${k}gr`, [P(x0, y1, h), P(x1, y1, h), P(x1, ym, rid), P(x0, ym, rid)], roof));
  out.push(poly(`${k}gs`, [P(x1, y0, h), P(x1, y1, h), P(x1, ym, rid)], "#D9CFBF"));
  out.push(poly(`${k}gd`, [P(l.x + l.w * 0.45, l.y + l.d - 0.3, 0), P(l.x + l.w * 0.62, l.y + l.d - 0.3, 0), P(l.x + l.w * 0.62, l.y + l.d - 0.3, 1.5), P(l.x + l.w * 0.45, l.y + l.d - 0.3, 1.5)], C.door, "lod-near"));
  return out;
}

function depotShape(l: Lot): El[] {
  const k = l.key;
  const out = box(k, l.x, l.y, l.w, l.d, l.h, C.depot.left, C.depot.right, C.depot.roof);
  const fy = l.y + l.d;
  out.push(poly(`${k}p`, [P(l.x + 0.4, fy, 0), P(l.x + l.w - 0.4, fy, 0), P(l.x + l.w - 0.4, fy, l.h * 0.72), P(l.x + 0.4, fy, l.h * 0.72)], C.depot.door));
  return out;
}

function plazaShape(l: Lot, i: number): El[] {
  const k = l.key;
  const out = box(k, l.x - 0.1, l.y - 0.1, l.w + 0.2, l.d + 0.2, 0.2, C.grassSide, C.grassSide, C.grass);
  if (l.col === 1) return out;   // la columna del medio es de la torre
  out.push(tree(`${k}t1`, l.x + 1.0, l.y + 1.4, i));
  out.push(tree(`${k}t2`, l.x + 2.5, l.y + 3.6, i + 1));
  return out;
}

/** Centro de la torre: en el medio de la plaza. */
export const TOWER_AT = { x: 38, y: 38 } as const;

/** La atalaya: la misma geometría del isotipo (src/brand.tsx), en el barrio. Sin animación. */
export function towerShape(): El[] {
  const { x: cx, y: cy } = TOWER_AT;
  const T = { body: "#ECE6D8", bodyShade: "#D6CCB8", ivory: "#FAFAF7", ivoryShade: "#E4E2DA", ink: C.ink, inkDark: "#1A2D40", inkLight: "#34506D", stone: "#C7D5DF", amber: "#E9B44C" };
  const out: El[] = [];
  const [gx, gy] = P(cx, cy, 0);
  out.push(<ellipse key="tw-sh" cx={gx} cy={gy + 4} rx={46} ry={20} fill={C.ink} opacity={0.1} />);
  out.push(...box("tw-base", cx - 2.3, cy - 2.3, 4.6, 4.6, 0.45, T.ivoryShade, T.ivoryShade, T.ivory));
  // cuerpo que se afina hacia arriba
  const b = 1.75, t = 1.35, z0 = 0.45, z1 = 8.6;
  out.push(poly("tw-bl", [P(cx - b, cy + b, z0), P(cx + b, cy + b, z0), P(cx + t, cy + t, z1), P(cx - t, cy + t, z1)], T.body));
  out.push(poly("tw-br", [P(cx + b, cy - b, z0), P(cx + b, cy + b, z0), P(cx + t, cy + t, z1), P(cx + t, cy - t, z1)], T.bodyShade));
  out.push(poly("tw-win", [P(cx - 0.3, cy + 1.56, 4.2), P(cx + 0.3, cy + 1.56, 4.2), P(cx + 0.3, cy + 1.52, 5.6), P(cx - 0.3, cy + 1.52, 5.6)], T.ink));
  out.push(...box("tw-band", cx - 1.65, cy - 1.65, 3.3, 3.3, 0.45, T.ivory, T.ivoryShade, T.ivory, 8.4));
  // mirador con aberturas
  const m = 1.9, mz0 = 8.85, mz1 = 11.0;
  out.push(...box("tw-mir", cx - m, cy - m, 2 * m, 2 * m, mz1 - mz0, T.ink, T.inkDark, T.ink, mz0));
  for (const o of [-1.5, 0.25]) {
    out.push(poly(`tw-ol${o}`, [P(cx + o, cy + m, 9.25), P(cx + o + 1.25, cy + m, 9.25), P(cx + o + 1.25, cy + m, 10.6), P(cx + o, cy + m, 10.6)], T.ivory));
    out.push(poly(`tw-or${o}`, [P(cx + m, cy + o, 9.25), P(cx + m, cy + o + 1.25, 9.25), P(cx + m, cy + o + 1.25, 10.6), P(cx + m, cy + o, 10.6)], T.stone));
  }
  // cubierta, mástil y bandera ámbar (estática)
  const r = 2.5, apex = 13.4;
  out.push(poly("tw-rl", [P(cx - r, cy + r, mz1), P(cx + r, cy + r, mz1), P(cx, cy, apex)], T.inkLight));
  out.push(poly("tw-rr", [P(cx + r, cy - r, mz1), P(cx + r, cy + r, mz1), P(cx, cy, apex)], T.ink));
  const [px0, py0] = P(cx, cy, apex - 0.1), [px1, py1] = P(cx, cy, 17.2);
  out.push(<line key="tw-pole" x1={px0} y1={py0} x2={px1} y2={py1} stroke={T.ink} strokeWidth={2.6} strokeLinecap="round" />);
  out.push(poly("tw-flag", [P(cx, cy, 17.2), P(cx + 2.7, cy - 0.7, 16.35), P(cx, cy, 15.5)], T.amber));
  return out;
}

type Item = { depth: number; el: El | El[] };

function buildScene(region?: (l: Lot) => boolean): Item[] {
  const items: Item[] = [];
  for (let bi = 0; bi < N; bi++) {
    for (let bj = 0; bj < N; bj++) {
      const bx = bi * (BLOCK + STREET), by = bj * (BLOCK + STREET);
      const lotsHere = LOTS.filter((l) => l.bi === bi && l.bj === bj && (!region || region(l)));
      if (!lotsHere.length) continue;
      items.push({ depth: bx + by - 1, el: box(`b${bi}${bj}`, bx, by, BLOCK, BLOCK, 0.35, C.walkSide, C.walkSide, C.walk) });
      // árboles en las esquinas de la vereda
      items.push({ depth: bx + by + BLOCK * 2, el: tree(`tc${bi}${bj}`, bx + BLOCK - 0.2, by + BLOCK - 0.2, bi + bj) });
    }
  }
  // la torre va después de la plaza y antes de las manzanas de adelante
  if (!region || LOTS.some((l) => l.kind === "plaza" && region(l))) items.push({ depth: 87.5, el: towerShape() });
  LOTS.forEach((l, i) => {
    if (region && !region(l)) return;
    const depth = l.x + l.w + l.y + l.d;
    if (l.kind === "plaza") items.push({ depth, el: plazaShape(l, i) });
    else if (l.kind === "casa") items.push({ depth, el: houseShape(l) });
    else if (l.kind === "deposito") items.push({ depth, el: depotShape(l) });
    else {
      const c = l.comercioId !== undefined ? BY_ID[l.comercioId] : undefined;
      items.push({ depth, el: comercioShape(l, c) });
      if (i % 3 === 0) items.push({ depth: depth + 1.2, el: person(`pp${l.key}`, l.x + l.w * 0.3, l.y + l.d + 1.5, ["#5F7C95", "#C9846A", "#8FA89A"][i % 3]) });
    }
  });
  return items.sort((a, b) => a.depth - b.depth);
}

function Ground() {
  const g = SPAN + 3;
  const out: El[] = [poly("ground", [P(-3, -3, 0), P(g, -3, 0), P(g, g, 0), P(-3, g, 0)], C.street)];
  // líneas de carril: aparecen al acercarse
  for (const st of STREETS) {
    for (let t = -1; t < SPAN + 1; t += 3) {
      const [a, b] = st.axis === "x" ? P(t, st.c, 0) : P(st.c, t, 0);
      const [cc, d] = st.axis === "x" ? P(t + 1.3, st.c, 0) : P(st.c, t + 1.3, 0);
      out.push(<line key={`l${st.id}${t}`} x1={a} y1={b} x2={cc} y2={d} stroke={C.lane} strokeWidth={2} strokeLinecap="round" opacity={0.55} className="lod-mid" />);
    }
  }
  return <g>{out}</g>;
}

/** Utilitarios de reparto que recorren dos avenidas, en loop suave. */
function Vans() {
  const routes = [
    { st: STREETS[1], from: -2, to: SPAN + 2, dur: 26, delay: 0, lane: -0.9 },
    { st: STREETS[5], from: -2, to: SPAN + 2, dur: 30, delay: 9, lane: 0.9 },
    { st: STREETS[2], from: -2, to: SPAN + 2, dur: 34, delay: 17, lane: -0.9 },
  ];
  return (
    <g className="vans" aria-hidden="true">
      {routes.map((r, i) => {
        const a = r.st.axis === "x" ? P(r.from, r.st.c + r.lane, 0) : P(r.st.c + r.lane, r.from, 0);
        const b = r.st.axis === "x" ? P(r.to, r.st.c + r.lane, 0) : P(r.st.c + r.lane, r.to, 0);
        const vx = r.st.axis === "x";
        // la camioneta se dibuja en el origen y se traslada con CSS
        const body = vx ? box(`v${i}`, -1.6, -0.75, 3.2, 1.5, 1.4, "#FFFFFF", "#D9DEE3", "#F4F6F8") : box(`v${i}`, -0.75, -1.6, 1.5, 3.2, 1.4, "#FFFFFF", "#D9DEE3", "#F4F6F8");
        const [ox, oy] = P(0, 0, 0);
        return (
          <g key={i} className="van" style={{ ["--x0" as string]: `${a[0] - ox}px`, ["--y0" as string]: `${a[1] - oy}px`, ["--x1" as string]: `${b[0] - ox}px`, ["--y1" as string]: `${b[1] - oy}px`, animationDuration: `${r.dur}s`, animationDelay: `-${r.delay}s` }}>
            <ellipse cx={ox} cy={oy + 3} rx={22} ry={9} fill="#243B53" opacity={0.15} />
            {body}
          </g>
        );
      })}
    </g>
  );
}

export interface SceneProps {
  /** Recorte en coordenadas del lienzo (escala 1): [x, y, ancho, alto]. Sin recorte, el barrio entero. */
  crop?: [number, number, number, number];
  /** Solo los locales que cumplen esto (para escenas chicas: más liviano). */
  region?: (l: Lot) => boolean;
  /** Sin camionetas animadas. */
  still?: boolean;
  title?: string;
  /** Calle resaltada (se dibuja sobre el asfalto, debajo de los edificios). */
  highlight?: Street | null;
}

function Glow({ st }: { st: Street }) {
  const a = st.axis === "x"
    ? [P(-1, st.c - 2, 0), P(SPAN + 1, st.c - 2, 0), P(SPAN + 1, st.c + 2, 0), P(-1, st.c + 2, 0)]
    : [P(st.c - 2, -1, 0), P(st.c + 2, -1, 0), P(st.c + 2, SPAN + 1, 0), P(st.c - 2, SPAN + 1, 0)];
  return <polygon className="street-glow" points={pts(a)} fill="#8FC1B8" />;
}

/** El barrio (sin marcadores). Es estático: se dibuja una sola vez por recorte. */
export const IsoScene = memo(function IsoScene({ crop, region, still, title, highlight }: SceneProps) {
  const items = useMemo(() => buildScene(region), [region]);
  const vb = crop ?? [0, 0, SCENE_W, SCENE_H];
  return (
    <svg className="iso-scene" viewBox={vb.join(" ")} width={vb[2]} height={vb[3]} role={title ? "img" : undefined}
      aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <Ground />
      {highlight && <Glow key={highlight.id} st={highlight} />}
      {/* las camionetas van por la calle: antes que los edificios, que las tapan cuando pasan por detrás */}
      {!still && <Vans />}
      {items.map((it, i) => <g key={i}>{it.el}</g>)}
    </svg>
  );
});

export type PinKind = "cli" | "in" | "no" | "nuevo";

export function pinKind(c: Comercio): PinKind {
  if (c.alta && c.st === "no") return "nuevo";
  return c.st;
}

function PinMark({ kind }: { kind: PinKind }) {
  if (kind === "cli") return <path d="M-4.5 0.2 l3 3 l6 -6.4" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />;
  if (kind === "in") return <g fill="#FFFFFF"><rect x={-4} y={-4.5} width={2.8} height={9} rx={1} /><rect x={1.2} y={-4.5} width={2.8} height={9} rx={1} /></g>;
  return <circle r={3.4} fill={C.ink} />;
}

const PIN_FILL: Record<PinKind, string> = { cli: "#31796F", in: "#687887", no: "#E9B44C", nuevo: "#E9B44C" };

export interface PinsProps {
  ids?: number[];                          // qué comercios marcar (por defecto, los de diciembre)
  selectedId?: number | null;
  dim?: (c: Comercio) => boolean;          // atenuar (por ejemplo, otro vendedor)
  onPick?: (id: number) => void;
  crop?: [number, number, number, number];
  animateIn?: boolean;
}

/** Marcadores de los comercios: chicos de lejos, con ícono de cerca. Van en un SVG encima del barrio. */
export const IsoPins = memo(function IsoPins({ ids, selectedId, dim, onPick, crop, animateIn }: PinsProps) {
  const list = (ids ?? DIC.map((d) => d.id)).map((id) => BY_ID[id]).filter((c) => !c.baja);
  const sorted = [...list].sort((a, b) => pinAnchor(a.id)[1] - pinAnchor(b.id)[1]);
  const vb = crop ?? [0, 0, SCENE_W, SCENE_H];
  const sel = selectedId != null ? BY_ID[selectedId] : null;
  return (
    <svg className="iso-pins" viewBox={vb.join(" ")} width={vb[2]} height={vb[3]} aria-hidden="true" focusable="false">
      {sorted.map((c, i) => {
        const [ax, ay] = pinAnchor(c.id);
        const kind = pinKind(c);
        const faded = dim?.(c);
        return (
          <g key={c.id} className={`pin pin--${kind}${faded ? " pin--dim" : ""}${animateIn ? " pin--in" : ""}`}
            transform={`translate(${ax.toFixed(1)} ${ay.toFixed(1)})`} style={{ ["--d" as string]: `${Math.min(i * 9, 1400)}ms` }}
            onClick={onPick ? () => onPick(c.id) : undefined}>
            <g className="pin-body">
              <ellipse cx={0} cy={0} rx={6} ry={3} fill={C.ink} opacity={0.2} />
              {/* de lejos: un punto */}
              <g className="lod-far-only">
                <circle cy={-8} r={9} fill={PIN_FILL[kind]} stroke="#FFFFFF" strokeWidth={3} />
                {kind === "nuevo" && <circle cy={-8} r={15} fill="none" stroke="#E9B44C" strokeWidth={2.5} strokeDasharray="4 4" />}
              </g>
              {/* de cerca: un pin con ícono */}
              <g className="lod-near-only">
                <line x1={0} y1={0} x2={0} y2={-22} stroke={C.ink} strokeWidth={2} opacity={0.5} />
                {kind === "nuevo" && <circle cy={-34} r={20} fill="none" stroke="#E9B44C" strokeWidth={2.5} strokeDasharray="5 4" />}
                <circle cy={-34} r={13} fill={PIN_FILL[kind]} stroke="#FFFFFF" strokeWidth={3} />
                <g transform="translate(0 -34)"><PinMark kind={kind} /></g>
              </g>
              {/* zona de toque más grande que el marcador */}
              <circle cy={-22} r={22} fill="transparent" className="pin-hit" />
            </g>
          </g>
        );
      })}
      {sel && !sel.baja && (() => {
        const [ax, ay] = pinAnchor(sel.id);
        return (
          <g transform={`translate(${ax.toFixed(1)} ${ay.toFixed(1)})`} className="pin-selected" pointerEvents="none">
            <g className="pin-sel-k">
              <g className="lod-near-only">
                <circle cy={-34} r={21} fill="none" stroke={C.ink} strokeWidth={3} />
                <circle cy={-34} r={21} fill="none" stroke={C.ink} strokeWidth={2} className="pin-pulse" />
              </g>
              <g className="lod-far-only">
                <circle cy={-8} r={15} fill="none" stroke={C.ink} strokeWidth={3} />
                <circle cy={-8} r={15} fill="none" stroke={C.ink} strokeWidth={2} className="pin-pulse" />
              </g>
            </g>
          </g>
        );
      })()}
    </svg>
  );
});

/** Recorte del lienzo alrededor de un punto de la calle (para escenas chicas). */
export function cropAround(x: number, y: number, wUnits: number, hPx: number): [number, number, number, number] {
  const [cx, cy] = iso(x, y, 0);
  const w = wUnits * 2 * 0.8660254 * 13;
  return [cx - w / 2, cy - hPx * 0.55, w, hPx];
}
