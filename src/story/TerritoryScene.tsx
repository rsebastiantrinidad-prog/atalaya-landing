import { useState } from "react";
import { BY_ID } from "../data/demo";
import { firstSample, PlanMap } from "../demo/PlanMap";

export function TerritoryScene() {
  const [selected, select] = useState(firstSample.id);
  const shop = BY_ID[selected];
  return (
    <figure className="territory-fig">
      <PlanMap mode="example" sel={selected} onPick={select} label="Ferreterías de ejemplo en Córdoba" />
      <figcaption>
        <div className="map-counts">
          <span><i className="dot dot--client" />Ya te compra</span>
          <span><i className="dot dot--opp" />Todavía no te compra</span>
        </div>
        <p aria-live="polite"><strong>{shop.name}</strong> · {shop.st === "no" ? "Posible cliente" : "Cliente"}</p>
        <p className="small">Tocá un punto para ver la ferretería. Vista fija de Córdoba con datos inventados. Mostramos 15 comercios de ejemplo.</p>
      </figcaption>
    </figure>
  );
}
