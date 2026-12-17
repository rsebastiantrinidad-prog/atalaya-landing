import { useEffect, useRef, useState } from "react";
import { BAJAS, DIC, TOP, WEB, type Comercio } from "../data/demo";
import "../styles/map.css";

export type PlanMode = "cartera" | "web" | "altas" | "example";

interface Props {
  mode: PlanMode;
  vend?: number;
  sel: number;
  onPick: (id: number) => void;
  label: string;
}

// Los datos tienen coordenadas ficticias. Asignamos la celda libre más cercana
// para que cada botón tenga 44 px y no tape a otro. En móvil se agrupan por zona.
function positions(list: Comercio[], cols: number, rows: number) {
  const cells = Array.from({ length: cols * rows }, (_, i) => ({
    col: i % cols, row: Math.floor(i / cols), shops: [] as Comercio[],
  }));
  const capacity = Math.ceil(list.length / cells.length);
  for (const d of list) {
    const x = (d.x / 200 + .5) * cols - .5;
    const y = (d.y / 200 + .5) * rows - .5;
    let best = Infinity, target = cells[0];
    for (const cell of cells) {
      if (cell.shops.length === capacity) continue;
      const distance = (cell.col - x) ** 2 + (cell.row - y) ** 2 + cell.shops.length * 2;
      if (distance < best) { best = distance; target = cell; }
    }
    target.shops.push(d);
  }
  return cells.filter(cell => cell.shops.length);
}

function marker(d: Comercio, mode: PlanMode) {
  const kind = d.baja ? "removed" : mode === "web" ? "web" : d.st;
  const isNew = d.alta && mode !== "example" && mode !== "web";
  return <i aria-hidden="true" key={d.id} className={"marker marker-" + kind + (isNew ? " marker-new" : "")}
    style={{ backgroundColor: kind === "web" ? WEB[d.web].c : undefined }}>{d.baja ? "×" : null}</i>;
}

// La portada y la ficha inicial de la demo destacan el mismo posible cliente.
export const firstSample = TOP[0];
const sample = [
  ...DIC.filter(d => d.st === "cli").slice(0, 6),
  firstSample,
  ...DIC.filter(d => d.st === "no" && d.id !== firstSample.id).slice(0, 8),
];
const changes = [...DIC.filter(d => d.alta), ...BAJAS];

export function PlanMap({ mode, vend = -1, sel, onPick, label }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(264);
  const example = mode === "example";
  const [group, setGroup] = useState<Comercio[]>([]);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => setGroup([]), [width, mode, vend]);
  const cols = Math.max(1, Math.floor(width / 44));
  const rows = example ? 6 : mode === "altas" ? 7 : Math.min(11, Math.ceil(DIC.length / cols));
  const list = example ? sample : mode === "altas" ? changes : DIC;
  const cells = positions(list, cols, rows);
  const visible = list.filter(d => vend < 0 || d.vend === vend);
  const pick = (id: number) => { setGroup([]); onPick(id); };
  return (
    <div className="shop-map" role="group" aria-label={label}>
      <div className="map-base">
        <iframe title="Google Maps · Centro de Córdoba" tabIndex={-1}
          src="https://www.google.com/maps?ll=-31.4167,-64.1850&z=14&hl=es&output=embed"
          referrerPolicy="strict-origin-when-cross-origin" />
        <div className="map-grid" inert={group.length > 0} ref={ref} style={{ gridTemplateColumns: "repeat(" + cols + ", 1fr)", gridTemplateRows: "repeat(" + rows + ", 44px)" }}>
          {cells.map(({ col, row, shops }) => {
            const items = shops.filter(d => vend < 0 || d.vend === vend);
            if (!items.length) return null;
            const d = items[0];
            const multiple = items.length > 1;
            const active = items.some(item => item.id === sel);
            const title = multiple ? "Ver " + items.length + " comercios juntos" : d.name;
            return (
              <button key={row + "-" + col} type="button" className="map-marker"
                aria-label={title} title={title} aria-pressed={active}
                style={{ gridColumn: col + 1, gridRow: row + 1 }}
                onClick={() => multiple ? setGroup(items) : pick(d.id)}>
                <span className={multiple ? "pin-set" : "pin-single"}
                  style={{ translate: (d.id * 7 % 11 - 5) + "px " + (d.id * 11 % 15 - 7) + "px" }}>
                  {items.map(item => marker(item, mode))}
                </span>
              </button>
            );
          })}
        </div>
        {group.length > 0 && (
          <div className="map-group">
            <button type="button" autoFocus onClick={() => setGroup([])}>Volver al mapa</button>
            {group.map(d => <button type="button" key={d.id} onClick={() => pick(d.id)}>{marker(d, mode)}{d.name}</button>)}
          </div>
        )}
      </div>
      {!example && (
        <label className="map-picker">Elegí un comercio para ver su ficha
          <select value={visible.some(d => d.id === sel) ? sel : ""} onChange={e => pick(+e.target.value)}>
            <option disabled value="">Seleccioná un comercio</option>
            {visible.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
