// Identidad de Atalaya (Brand Origin 1.1): la torre de observación es el invariante de los tres niveles.
// - Isotipo reducido: torre, plataforma, dos edificios neutros y el comercio ámbar (40–119 px).
// - Microisotipo: silueta de la torre sobre azul, con bandera ámbar y base verde (16–39 px; favicon en public/).
// Los colores salen de la paleta de marca; las caras isométricas son tonos derivados.

const K = 2.9; // tamaño de una unidad isométrica en el viewBox de 64
const OX = 32;
const OY = 26;
const C30 = Math.cos(Math.PI / 6);

const pt = (x: number, y: number, z: number) =>
  `${(OX + (x - y) * C30 * K).toFixed(2)},${(OY + (x + y) * 0.5 * K - z * K).toFixed(2)}`;
const poly = (...p: [number, number, number][]) => p.map(([x, y, z]) => pt(x, y, z)).join(" ");

const INK = "#243B53";
const INK_DARK = "#1A2D40";
const INK_LIGHT = "#34506D";
const IVORY = "#FAFAF7";
const IVORY_SHADE = "#E4E2DA";
const TOWER = "#ECE6D8";
const TOWER_SHADE = "#D6CCB8";
const GREEN = "#31796F";
const AMBER = "#E9B44C";
const AMBER_TOP = "#F2C96F";
const AMBER_SHADE = "#C9922B";
const STONE = "#E7ECEF";
const STONE_L = "#C7D5DF";
const STONE_R = "#A7BBCA";

/** Caja isométrica: [x0, y0] esquina trasera, ancho w (eje x), fondo d (eje y), de z0 a z1. */
function Box({ x, y, w, d, z0, z1, top, left, right }: {
  x: number; y: number; w: number; d: number; z0: number; z1: number; top: string; left: string; right: string;
}) {
  return (
    <g>
      <polygon points={poly([x, y + d, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x, y + d, z1])} fill={left} />
      <polygon points={poly([x + w, y, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x + w, y, z1])} fill={right} />
      <polygon points={poly([x, y, z1], [x + w, y, z1], [x + w, y + d, z1], [x, y + d, z1])} fill={top} />
    </g>
  );
}

/** Tronco de pirámide (cuerpo de la torre, que se afina hacia arriba). */
function Frustum({ cx, cy, b, t, z0, z1, left, right }: {
  cx: number; cy: number; b: number; t: number; z0: number; z1: number; left: string; right: string;
}) {
  return (
    <g>
      <polygon points={poly([cx - b, cy + b, z0], [cx + b, cy + b, z0], [cx + t, cy + t, z1], [cx - t, cy + t, z1])} fill={left} />
      <polygon points={poly([cx + b, cy - b, z0], [cx + b, cy + b, z0], [cx + t, cy + t, z1], [cx + t, cy - t, z1])} fill={right} />
    </g>
  );
}

export function Isotipo({ size = 44, title }: { size?: number; title?: string }) {
  const tx = 3.8, ty = 3.8; // centro de la torre
  const m = 1.65; // medio lado del mirador
  const ops = [-1.3, 0.35]; // aberturas del mirador
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-hidden={title ? undefined : true}
      aria-label={title} className="isotipo">
      {/* plataforma: base azul, borde marfil, suelo verde y dos calles */}
      <Box x={0} y={0} w={10} d={10} z0={-1.9} z1={-0.6} top={INK} left={INK} right={INK_DARK} />
      <Box x={0} y={0} w={10} d={10} z0={-0.6} z1={0} top={IVORY} left={IVORY_SHADE} right={IVORY_SHADE} />
      <polygon points={poly([0.9, 0.9, 0], [9.1, 0.9, 0], [9.1, 9.1, 0], [0.9, 9.1, 0])} fill={GREEN} />
      <polygon points={poly([0.9, 5.65, 0], [5.6, 5.65, 0], [5.6, 6.35, 0], [0.9, 6.35, 0])} fill={IVORY} />
      <polygon points={poly([5.6, 0.9, 0], [6.3, 0.9, 0], [6.3, 9.1, 0], [5.6, 9.1, 0])} fill={IVORY} />

      {/* edificio neutro, atrás a la derecha */}
      <Box x={6.7} y={0.9} w={2.4} d={2.4} z0={0} z1={3.8} top={STONE} left={STONE_L} right={STONE_R} />

      {/* torre: cuerpo claro que se afina, mirador con aberturas, cubierta azul y bandera ámbar */}
      <Frustum cx={tx} cy={ty} b={1.55} t={1.2} z0={0} z1={5.4} left={TOWER} right={TOWER_SHADE} />
      <polygon points={poly([tx - 0.28, ty + 1.37, 2.5], [tx + 0.28, ty + 1.37, 2.5], [tx + 0.28, ty + 1.34, 3.6], [tx - 0.28, ty + 1.34, 3.6])} fill={INK} />
      <Box x={tx - 1.45} y={ty - 1.45} w={2.9} d={2.9} z0={5.2} z1={5.65} top={IVORY} left={IVORY} right={IVORY_SHADE} />
      <Box x={tx - m} y={ty - m} w={2 * m} d={2 * m} z0={5.65} z1={7.45} top={INK} left={INK} right={INK_DARK} />
      {ops.map((o) => (
        <polygon key={`l${o}`} points={poly([tx + o, ty + m, 5.95], [tx + o + 0.95, ty + m, 5.95], [tx + o + 0.95, ty + m, 7.1], [tx + o, ty + m, 7.1])} fill={IVORY} />
      ))}
      {ops.map((o) => (
        <polygon key={`r${o}`} points={poly([tx + m, ty + o, 5.95], [tx + m, ty + o + 0.95, 5.95], [tx + m, ty + o + 0.95, 7.1], [tx + m, ty + o, 7.1])} fill={STONE_L} />
      ))}
      <polygon points={poly([tx - 2.15, ty + 2.15, 7.45], [tx + 2.15, ty + 2.15, 7.45], [tx, ty, 9.4])} fill={INK_LIGHT} />
      <polygon points={poly([tx + 2.15, ty - 2.15, 7.45], [tx + 2.15, ty + 2.15, 7.45], [tx, ty, 9.4])} fill={INK} />
      <polyline points={poly([tx, ty, 9.3], [tx, ty, 12.2])} fill="none" stroke={INK} strokeWidth="0.95" strokeLinecap="round" />
      <polygon points={poly([tx, ty, 12.2], [tx + 2.2, ty - 0.55, 11.55], [tx, ty, 10.9])} fill={AMBER} />

      {/* edificio neutro bajo, adelante a la izquierda */}
      <Box x={0.9} y={6.9} w={2.3} d={2.2} z0={0} z1={2.2} top={STONE} left={STONE_L} right={STONE_R} />

      {/* comercio ámbar con toldo a rayas: la oportunidad descubierta */}
      <Box x={6.6} y={6.3} w={2.5} d={2.6} z0={0} z1={2.5} top={AMBER_TOP} left={AMBER} right={AMBER_SHADE} />
      {[0, 1, 2].map((i) => (
        <polygon key={i} points={poly([6.8 + i * 0.8, 8.9, 2.0], [7.2 + i * 0.8, 8.9, 2.0], [7.2 + i * 0.8, 9.3, 1.45], [6.8 + i * 0.8, 9.3, 1.45])} fill={IVORY} />
      ))}
    </svg>
  );
}

/** Microisotipo: silueta frontal de la torre, redibujada para leerse a 16–39 px. Igual que public/favicon.svg. */
export function Microisotipo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <clipPath id="micro-clip"><rect width="32" height="32" rx="7" /></clipPath>
      <g clipPath="url(#micro-clip)">
        <rect width="32" height="32" fill={INK} />
        <path d="M-2 34 L-2 27 Q16 20.5 34 27 L34 34 Z" fill={GREEN} />
      </g>
      <path d="M11.8 26 L12.9 15.6 L19.1 15.6 L20.2 26 Z" fill={IVORY} />
      <rect x="10.6" y="10.2" width="10.8" height="5.4" fill={IVORY} />
      <rect x="12.1" y="11.4" width="3.2" height="2.9" fill={INK} />
      <rect x="16.7" y="11.4" width="3.2" height="2.9" fill={INK} />
      <path d="M9 10.4 L16 6.6 L23 10.4 Z" fill={IVORY} />
      <path d="M16 6.8 V2.6" stroke={IVORY} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M16.5 2.6 L21.6 3.9 L16.5 5.2 Z" fill={AMBER} />
      <rect x="15.1" y="18.5" width="1.8" height="3.2" rx=".4" fill={INK} />
    </svg>
  );
}

/** Logotipo horizontal: isotipo a la izquierda y "Atalaya" en DM Sans fuerte, azul profundo. */
export function Marca({ size = 44, descriptor = false }: { size?: number; descriptor?: boolean }) {
  return (
    <span className={`marca${descriptor ? " marca--desc" : ""}`}>
      <Isotipo size={size} />
      <span className="marca-text">
        <span className="marca-name">Atalaya</span>
        {descriptor && <span className="marca-desc">Inteligencia comercial territorial</span>}
      </span>
    </span>
  );
}
