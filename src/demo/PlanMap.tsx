// Plano esquemático (vista desde arriba) del mismo barrio inventado. Más fácil de leer para comparar
// grupos que la vista isométrica, y con el mismo lugar para cada comercio.

import { memo } from "react";

import { ALL, BAJAS, DIC, VEND, WEB, type Comercio } from "../data/demo";
import { BLOCK, LOT_OF, N, SPAN, STREET } from "../iso/city";

export type PlanMode = "cartera" | "web" | "altas";

const FILL = { cli: "#31796F", in: "#687887", no: "#E9B44C" } as const;
const PAD = 7;

function at(id: number): [number, number] {
  const l = LOT_OF.get(id)!;
  return [l.x + l.w / 2, l.y + l.d / 2];
}

interface Props {
  mode: PlanMode;
  vend: number;
  sel: number;
  onPick: (id: number) => void;
  label: string;
}

export const PlanMap = memo(function PlanMap({ mode, vend, sel, onPick, label }: Props) {
  const list: Comercio[] = mode === "altas" ? [...DIC, ...BAJAS] : DIC;
  const selected = ALL.find((d) => d.id === sel);
  // norte arriba, sur abajo; este y oeste en vertical para no tapar las manzanas
  const zones: [string, number, number, number][] = [
    [`${VEND[0].z} · ${VEND[0].n}`, SPAN / 2, -PAD + 4.4, 0],
    [`${VEND[1].z} · ${VEND[1].n}`, SPAN + PAD - 4.2, SPAN / 2, 90],
    [`${VEND[2].z} · ${VEND[2].n}`, SPAN / 2, SPAN + PAD - 2.4, 0],
    [`${VEND[3].z} · ${VEND[3].n}`, -PAD + 4.2, SPAN / 2, -90],
  ];
  return (
    <svg className="plan" viewBox={`${-PAD} ${-PAD} ${SPAN + PAD * 2} ${SPAN + PAD * 2}`} role="img" aria-label={label}>
      <rect x={-PAD} y={-PAD} width={SPAN + PAD * 2} height={SPAN + PAD * 2} rx={3} fill="#E4EBEA" />
      <rect x={-1.5} y={-1.5} width={SPAN + 3} height={SPAN + 3} rx={2} fill="#C9D6D4" />
      {Array.from({ length: N * N }, (_, k) => {
        const bi = Math.floor(k / N), bj = k % N;
        const plaza = bi === 2 && bj === 2;
        return <rect key={k} x={bi * (BLOCK + STREET)} y={bj * (BLOCK + STREET)} width={BLOCK} height={BLOCK} rx={1.4} fill={plaza ? "#C6D9C2" : "#F6F4EE"} />;
      })}
      {/* cuadrantes de cada vendedor */}
      <g className="plan-zones" aria-hidden="true">
        <path d={`M0 0 L${SPAN} ${SPAN} M${SPAN} 0 L0 ${SPAN}`} stroke="#243B53" strokeOpacity={0.12} strokeWidth={0.35} strokeDasharray="1 1.2" />
        {zones.map(([t, x, y, rot], i) => (
          <text key={i} x={x} y={y} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} textAnchor="middle" dominantBaseline="middle" fontSize={2.6} fontWeight={vend === i ? 800 : 600} fill={vend === i ? "#243B53" : "#526577"}>{t}</text>
        ))}
      </g>
      {list.map((d) => {
        const [x, y] = at(d.id);
        const faded = (vend >= 0 && d.vend !== vend) || (mode === "altas" && !d.alta && !d.baja);
        if (mode === "altas" && d.baja) {
          return (
            <g key={d.id} className="plan-pt" onClick={() => onPick(d.id)} opacity={faded ? 0.25 : 1}>
              <circle cx={x} cy={y} r={2.4} fill="transparent" />
              <path d={`M${x - 1.1} ${y - 1.1}l2.2 2.2m0-2.2l-2.2 2.2`} stroke="#526577" strokeWidth={0.6} strokeLinecap="round" />
            </g>
          );
        }
        const fill = mode === "web" ? WEB[d.web].c : FILL[d.st];
        return (
          <g key={d.id} className="plan-pt" onClick={() => onPick(d.id)} opacity={faded ? 0.2 : 1}>
            <circle cx={x} cy={y} r={2.4} fill="transparent" />
            {d.alta && mode !== "web" && <circle cx={x} cy={y} r={2.1} fill="none" stroke="#C9922C" strokeWidth={0.4} strokeDasharray="0.8 0.6" />}
            <circle cx={x} cy={y} r={mode === "altas" && d.alta ? 1.35 : 1.15} fill={fill} stroke="#FFFFFF" strokeWidth={0.35} />
          </g>
        );
      })}
      {selected && (() => {
        const [x, y] = at(selected.id);
        return <circle cx={x} cy={y} r={2.5} fill="none" stroke="#243B53" strokeWidth={0.55} pointerEvents="none" />;
      })()}
    </svg>
  );
});
