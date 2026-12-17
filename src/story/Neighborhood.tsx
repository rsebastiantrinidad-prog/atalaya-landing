import { memo } from "react";
import { towerShape } from "../iso/IsoScene";
import { iso } from "../iso/city";

// Una sola maqueta para el relato. El mapa de Google y la demo siguen siendo independientes.
const [cx, cy] = iso(38, 38);
const shops = [
  { x: 196, y: 165, client: true }, { x: 444, y: 165 },
  { x: 72, y: 237 }, { x: 568, y: 237, client: true },
  { x: 196, y: 309, client: true }, { x: 444, y: 309, first: true },
  { x: 320, y: 381 },
];

export const NeighborhoodArt = memo(function NeighborhoodArt() {
  return (
    <svg className="art-definitions" width="0" height="0" aria-hidden="true">
      <defs>
        <g id="shop-block">
          <path fill="var(--border)" d="M-104 0 0 60 104 0v6L0 66-104 6Z" />
          <path fill="var(--surface)" d="M-104 0 0-60 104 0 0 60Z" />
        </g>
        <g id="shop-tree">
          <ellipse rx="12" ry="5" fill="var(--ink)" opacity=".12" />
          <path d="M0 0V-23" stroke="var(--ink-muted)" strokeWidth="4" />
          <circle cy="-25" r="14" fill="var(--tree)" />
          <circle cx="-4" cy="-30" r="7" fill="var(--surface)" opacity=".24" />
        </g>
        <g id="hardware-store">
          <use href="#shop-block" />
          <path fill="var(--surface-card)" d="M-68-49 0-10V39L-68 0Z" />
          <path fill="var(--border)" d="M0 39V-10L60-45V4Z" />
          <path fill="var(--surface-muted)" d="M-68-49-8-84 60-45 0-10Z" />
          <path fill="var(--border)" d="M-54-49-8-76 46-45 0-18Z" />
          <path fill="var(--surface-muted)" d="M-49-46-8-70 41-42 0-18Z" />
          <g transform="matrix(1 .577 0 1 -68 -49)">
            <path fill="var(--ink-muted)" d="M6 19H22V49H6ZM27 19H62V43H27Z" />
            <path fill="var(--glass)" d="M29 21H43V41H29ZM46 21H60V41H46ZM8 21H20V38H8Z" />
            <path fill="currentColor" d="M0 10H68L58 22H-10Z" />
            <path fill="var(--surface-card)" opacity=".7" d="M9 10H18L8 22H-1ZM27 10H36L26 22H17ZM45 10H54L44 22H35Z" />
            <path fill="currentColor" d="M-10 22H58V27H-10Z" />
          </g>
          <path fill="var(--inactive)" d="M10-3 24-11V5L10 13ZM32-16 46-24V-8L32 0Z" opacity=".56" />
          <use href="#shop-tree" x="70" y="7" />
        </g>
        <g id="neighborhood">
          <path fill="var(--road)" d="M320 27 682 237 320 447-42 237Z" />
          {[-1, 1].map(side => (
            <g key={side} transform={side === -1 ? "translate(640) scale(-1 1)" : undefined}>
              <path d="M10 201 382 417M134 129 506 345M258 57 630 273" fill="none" stroke="var(--surface)" strokeWidth="2" strokeDasharray="9 8" />
            </g>
          ))}
          {shops.slice(0, 4).map((shop, i) => <use key={i} href="#hardware-store" x={shop.x} y={shop.y} color={i % 2 ? "var(--slate-awning)" : "var(--client)"} />)}
          <use href="#shop-block" x="320" y="237" />
          <path fill="var(--park)" d="M230 237 320 185 410 237 320 289Z" />
          <use href="#shop-tree" x="258" y="240" />
          <use href="#shop-tree" x="374" y="243" />
          <g transform={`translate(${320 - cx} ${237 - cy})`}>{towerShape()}</g>
          {shops.slice(4).map((shop, i) => <use key={i} href="#hardware-store" x={shop.x} y={shop.y} color={i === 1 ? "var(--client)" : "var(--slate-awning)"} />)}
        </g>
      </defs>
    </svg>
  );
});

export function Neighborhood({ stage, detail }: { stage: number; detail?: boolean }) {
  if (detail) {
    return (
      <svg className="neighborhood" viewBox="-165 -146 330 222" aria-hidden="true" data-scene={stage}>
        <use href="#hardware-store" color="var(--client)" />
        <g transform="translate(-5 -95)">
          <circle r="37" fill="var(--opportunity-soft)" stroke="var(--opportunity-ink)" strokeDasharray="4 4" />
          <rect x="-24" y="-16" width="48" height="32" rx="4" fill="var(--opportunity)" />
          <path d="M-22-14 0 2 22-14" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="neighborhood" viewBox="-50 0 740 460" aria-hidden="true" data-scene={stage}>
      <use href="#neighborhood" />
      {shops.map(({ x, y, client, first }, i) => (
        <g key={i} transform={`translate(${x - 5} ${y - 71})`} className={client ? "known-shop" : first ? "first-shop" : "other-shop"}>
          {first && <circle className="focus-shop" r="43" fill="var(--opportunity-soft)" stroke="var(--opportunity-ink)" strokeDasharray="5 5" strokeWidth="2" />}
          {client ? (
            <>
              <circle r="20" fill="var(--client)" stroke="var(--surface-card)" strokeWidth="4" />
              <path d="m-8 0 6 6 11-12" stroke="var(--surface-card)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : (
            <rect width="32" height="32" x="-16" y="-16" rx="6" transform="rotate(45)" fill="var(--opportunity)" stroke="var(--surface-card)" strokeWidth="4" />
          )}
          {first && <path className="focus-shop" d="M-11-7H11V7H-11ZM-11-7 0 1 11-7" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" />}
        </g>
      ))}
    </svg>
  );
}
