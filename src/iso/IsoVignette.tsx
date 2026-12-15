// Una escena chica del mismo barrio: un recorte alrededor de un punto, con los marcadores que se elijan.

import type { ReactNode } from "react";

import { iso, type Lot } from "./city";
import { IsoPins, IsoScene, cropAround } from "./IsoScene";
import type { Comercio } from "../data/demo";

interface Props {
  center: [number, number];     // punto del barrio (unidades del mundo)
  width: number;                // ancho del recorte, en unidades
  height: number;               // alto, en px del lienzo
  pins?: number[];
  dim?: (c: Comercio) => boolean;
  title: string;
  children?: ReactNode;         // superposiciones HTML
  pinScale?: number;
  className?: string;
}

export function IsoVignette({ center, width, height, pins = [], dim, title, children, pinScale = 1.15, className }: Props) {
  const crop = cropAround(center[0], center[1], width, height);
  const [cx, cy, cw, ch] = crop;
  // solo los locales que caen en el recorte (más un margen): la escena queda liviana
  const region = (l: Lot) => {
    const [sx, sy] = iso(l.x + l.w / 2, l.y + l.d / 2, 0);
    return sx > cx - 80 && sx < cx + cw + 80 && sy > cy - 40 && sy < cy + ch + 160;
  };
  return (
    <div className={`iso-frame${className ? ` ${className}` : ""}`} data-lod="near" style={{ ["--pin-k" as string]: pinScale, aspectRatio: `${cw} / ${ch}` }}>
      <IsoScene crop={crop} region={region} still title={title} />
      {pins.length > 0 && <IsoPins crop={crop} ids={pins} dim={dim} />}
      {children}
    </div>
  );
}
