// Datos inventados de una distribuidora y los comercios de su zona.
// Es el mismo generador de la landing original (misma semilla y mismo orden de sorteos), así que los números
// no cambian: 121 comercios en diciembre, 45 clientes, 76 que no compran, 6 sin compras hace más de 60 días,
// 3 nuevos en Google Maps y 2 que ya no figuran.

export type Web = "sin" | "redes" | "agre" | "prop";
export type Estado = "cli" | "in" | "no";

export interface Comercio {
  id: number;
  name: string;
  x: number;            // posición esquemática en un círculo de radio 100 (no es geografía real)
  y: number;
  km: string;           // distancia al centro de la zona, con punto decimal
  vend: number;         // índice en VEND
  web: Web;
  rating: number;
  rev: number;
  phone: string;
  cel: boolean;
  pot: number;          // potencial de compra
  acc: number;          // facilidad de contacto
  prio: number;         // prioridad de visita
  elogio: string;       // lo que destacan sus clientes
  st: Estado;
  alta: boolean;        // nuevo en Google Maps desde el último relevamiento
  baja: boolean;        // estaba en noviembre y ya no figura
}

export interface Vendedor { n: string; z: string }
export interface Tarjeta { id: number; col: number; note: string; late: string | false }

export const VEND: Vendedor[] = [
  { n: "Carla", z: "Norte" }, { n: "Diego", z: "Este" }, { n: "Lucía", z: "Sur" }, { n: "Martín", z: "Oeste" },
];

// Presencia digital: una escala de un solo tono (más oscuro = más digitalizado).
export const WEB: Record<Web, { l: string; c: string }> = {
  sin: { l: "Sin web", c: "#D3DCE4" },
  redes: { l: "Solo redes", c: "#9DB0C2" },
  agre: { l: "Agregador", c: "#5F7C95" },
  prop: { l: "Web propia", c: "#243B53" },
};

export const COLS = ["Por contactar", "Contactado", "Interesado", "Visita agendada", "Propuesta enviada", "Cliente nuevo"];

export const THEMES: [string, number, string][] = [
  ["Falta de stock", 31, "Fui dos veces por el mismo repuesto y nunca lo tenían."],
  ["Demora en la atención", 24, "Había una sola persona atendiendo y esperé veinte minutos."],
  ["Precios que cambian", 18, "El precio de la semana pasada ya no era el mismo."],
  ["Horarios cortos", 15, "Cierran justo cuando uno sale de trabajar."],
  ["Medios de pago", 12, "No aceptaban transferencia."],
];

const PRE = ["Ferretería", "Bulonera", "Pinturería y Ferretería", "Ferretería Industrial", "Corralón y Ferretería", "Sanitarios y Ferretería", "Ferretería y Electricidad"];
const WORDS = ["Los Tres Clavos", "Del Parque", "Arco Iris", "La Llave Inglesa", "El Tornillo Feliz", "La Tuerca Alegre", "El Martillo de Oro", "Don Bulón", "La Escuadra", "El Nivel Justo", "Punto Llave", "La Morsa", "El Taladro Azul", "La Pinza Roja", "El Serrucho", "Doña Arandela", "La Tenaza", "Mil Tornillos", "La Garlopa", "El Fierro Fino", "La Plomada", "Las Mil Llaves", "El Clavo Torcido", "Cuatro Tuercas", "La Cinta Métrica", "El Remache", "Rosca Fina", "La Abrazadera", "El Formón", "Grampa Norte", "La Espátula", "El Pico y la Pala", "La Mecha Larga", "El Buen Bulón", "La Lija Fina", "El Tarugo", "Llave Maestra", "La Bisagra", "El Candado", "La Manija"];
const ELOGIO = ["la buena atención", "que siempre tienen stock", "el asesoramiento", "la rapidez para atender", "que abren temprano", "los precios"];
const NOTES = ["Atiende el dueño a la mañana", "Le escribí por WhatsApp", "Compra a otro mayorista; le interesa entrega en 48 h", "Visita el jueves a la mañana", "Le pasé precios por volumen", "Primer pedido confirmado"];

function generar() {
  let s = 42;
  const rnd = () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
  const shuffle = <T,>(a: T[]): T[] => {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const names: string[] = [];
  const used = new Set<string>();
  while (names.length < 123) {
    const n = pick(PRE) + " " + pick(WORDS);
    if (!used.has(n)) { used.add(n); names.push(n); }
  }

  const mk = (i: number): Comercio => {
    const ang = rnd() * Math.PI * 2, r = Math.sqrt(0.04 + rnd() * 0.96) * 100;
    const x = Math.cos(ang) * r, y = -Math.sin(ang) * r;
    const deg = ang * 180 / Math.PI;
    const vi = deg < 45 || deg >= 315 ? 1 : deg < 135 ? 0 : deg < 225 ? 3 : 2;
    const u = rnd(), web: Web = u < .4 ? "sin" : u < .7 ? "redes" : u < .8 ? "agre" : "prop";
    const rating = Math.round((3.2 + rnd() * 1.7) * 10) / 10;
    const rev = Math.round(5 + Math.pow(rnd(), 2.2) * 595);
    const cel = rnd() < .7;
    const num = String(i * 7 % 1000).padStart(3, "0");
    const phone = cel ? "+54 9 351 000-0" + num : "0351 000-1" + num;
    const pot = Math.max(5, Math.min(98, Math.round(Math.log10(rev + 1) / 2.8 * 75 + (rating - 3.2) * 15 + (rnd() - .5) * 10)));
    const acc = Math.max(5, Math.min(97, Math.round((cel ? 55 : 20) + (1 - r / 100) * 30 + (rnd() - .5) * 12)));
    return {
      id: i, name: names[i], x, y, km: (r * 0.03).toFixed(1), vend: vi, web, rating, rev, phone, cel, pot, acc,
      prio: Math.round(pot * .6 + acc * .4), elogio: pick(ELOGIO), st: "no", alta: false, baja: false,
    };
  };

  const all = Array.from({ length: 123 }, (_, i) => mk(i));
  // 121 en diciembre + 2 que solo estaban en noviembre
  const dic = all.slice(0, 121), bajas = all.slice(121);
  const idx = shuffle(dic.map((d) => d.id));
  const cliIds = new Set(idx.slice(0, 45));
  const inact = new Set(idx.slice(0, 6));
  const noCli = dic.filter((d) => !cliIds.has(d.id));
  const altas = [noCli[3].id, noCli[11].id, idx[20]]; // 2 no clientes + 1 cliente
  dic.forEach((d) => { d.st = inact.has(d.id) ? "in" : cliIds.has(d.id) ? "cli" : "no"; d.alta = altas.includes(d.id); });
  bajas[0].st = "cli"; bajas[1].st = "no"; bajas.forEach((b) => { b.baja = true; });
  const notInMap = [bajas[0].name, "Ferretería Las Cuatro Esquinas", "Bulonera El Galpón Viejo", "Ferretería Doña Tuerca", "Corralón El Pisón"];

  const top = [...noCli].sort((a, b) => b.prio - a.prio);
  const dist = [4, 3, 2, 2, 2, 1];
  let k = 0;
  const board: Tarjeta[] = [];
  dist.forEach((n, c) => { for (let j = 0; j < n; j++) { board.push({ id: top[k].id, col: c, note: NOTES[c], late: false }); k++; } });
  board[4].late = "Sin novedad hace 3 días";
  board[7].late = "Volver a contactar: vencido ayer";

  return { all, dic, bajas, noCli, top, notInMap, board };
}

// Los nombres originales intervienen en los sorteos. Aplicamos los nombres visibles
// al terminar, sin alterar la semilla, las listas originales ni el orden de los comercios.
const D = generar();
const rubros = ["Almacén", "Ferretería", "Hotel", "Farmacia", "Panadería", "Restaurante", "Veterinaria", "Librería", "Taller", "Peluquería", "Cafetería"];
const nombres = ["Los Aromos", "Del Parque", "El Molino", "Las Palmas", "San Martín", "La Esquina", "El Puente", "Buen Aire", "Los Tilos", "Del Centro", "La Plaza", "Las Acacias", "Nueva Córdoba"];
function nombreComercial(id: number) {
  return rubros[id % rubros.length] + " " + nombres[id % nombres.length];
}

for (const comercio of D.all) comercio.name = nombreComercial(comercio.id);
D.notInMap = D.notInMap.map((_, i) => i === 0 ? D.bajas[0].name : nombreComercial(D.all.length + i - 1));

export const ALL = D.all;
export const DIC = D.dic;
export const BAJAS = D.bajas;
export const NO_CLIENTES = D.noCli;
export const TOP = D.top;                    // no clientes por prioridad de visita
export const NOT_IN_MAP = D.notInMap;        // clientes de la cartera que no aparecen en Google Maps
export const BOARD_INICIAL = D.board;
export const BY_ID: Record<number, Comercio> = Object.fromEntries(ALL.map((d) => [d.id, d]));

export const fmt = (n: number) => n.toLocaleString("es-AR");

export function clase(d: Comercio): string {
  return d.pot >= 60 && d.acc >= 60 ? "Visitar primero" : d.pot >= 60 ? "Vale la visita" : d.acc >= 60 ? "Fácil de contactar, compra chica" : "Más adelante";
}

export function motivos(d: Comercio): string[] {
  const w: string[] = [];
  w.push(d.rev >= 150 ? `${d.rev} reseñas: mueve mucho público` : d.rev >= 40 ? `${d.rev} reseñas: movimiento medio` : `Solo ${d.rev} reseñas: local chico o nuevo`);
  w.push(d.rating >= 4.4 ? `Rating ${fmt(d.rating)}: lo eligen sus clientes` : d.rating < 3.8 ? `Rating ${fmt(d.rating)}: hay quejas que escuchar` : `Rating ${fmt(d.rating)}`);
  w.push(d.cel ? "Tiene celular: se le puede escribir por WhatsApp" : "Solo teléfono fijo: conviene pasar por el local");
  w.push(`A ${d.km.replace(".", ",")} km del centro de la zona`);
  if (d.alta) w.push("Apareció en Google Maps desde el último relevamiento: puede ser un local nuevo");
  return w;
}

export function mensaje(d: Comercio): string {
  const v = VEND[d.vend];
  return `Hola, ¿qué tal? Soy ${v.n}, de Distribuidora del Centro. Vi que sus clientes destacan ${d.elogio} en las reseñas, y eso es justo lo que cuidamos con nuestras entregas. ¿Les puedo pasar a dejar la lista de precios esta semana?`;
}

export const ESTADO_LABEL: Record<Estado, string> = { cli: "Te compra", in: "Sin compras hace más de 60 días", no: "Todavía no te compra" };
