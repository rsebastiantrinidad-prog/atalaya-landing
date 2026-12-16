import { NO_CLIENTES, TOP } from "../data/demo";

export type StoryStage = "known" | "gap" | "discovery" | "action" | "resolved";

const captions = {
  known: "Ferreterías en Córdoba",
  gap: "Tu zona de venta en Córdoba",
  discovery: NO_CLIENTES.length + " ferreterías fuera de tu lista",
  action: TOP[0].name,
  resolved: "Tu próximo contacto en Córdoba",
};

export function TerritoryScene({ stage }: { stage: StoryStage }) {
  return (
    <figure className="territory-fig">
      <div className="territory" data-stage={stage}>
        <iframe
          title={"Google Maps · " + captions[stage]}
          src="https://www.google.com/maps?q=-31.4167,-64.1850&z=15&hl=es&output=embed"
          loading={stage === "known" ? "eager" : "lazy"}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <figcaption className="territory-cap">
        <strong>{captions[stage]}</strong>
        <span>El punto marca una ubicación de ejemplo. Los datos comerciales son inventados.</span>
      </figcaption>
    </figure>
  );
}

export function Swatch({ k }: { k: "known" | "opp" | "in" }) {
  return (
    <svg className="sw" width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">
      {k === "known" && <circle r={6} fill="var(--client)" />}
      {k === "opp" && <path d="M0 -7 L7 0 L0 7 L-7 0 Z" fill="var(--opportunity)" />}
      {k === "in" && <circle r={5} fill="none" stroke="var(--inactive)" strokeWidth={2} />}
    </svg>
  );
}
