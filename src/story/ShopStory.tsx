import { useEffect, useRef, useState } from "react";
import { DIC, NO_CLIENTES } from "../data/demo";
import { Neighborhood, NeighborhoodArt } from "./Neighborhood";

const clients = DIC.length - NO_CLIENTES.length;

// El regreso a la misma lista cierra el círculo. El costo es elegir a qué dedicar tiempo.
const scenes = [
  {
    title: "Los pedidos de siempre",
    copy: "Es lunes. Preparás los pedidos y reconocés cada nombre de la lista. Te llevó años ganarte esa confianza. Ahora querés llegar a más ferreterías de Córdoba.",
    label: "Ya son clientes",
  },
  {
    title: "A dos cuadras de un cliente",
    copy: "Mirás tu zona con Atalaya. A dos cuadras de donde entregás herramientas cada lunes, descubrís una ferretería que nunca te hizo un pedido.",
    label: "Todavía no te compran",
  },
  {
    title: "El primer mensaje",
    copy: "Hoy solo podés contactar a un negocio. En Atalaya encontrás el celular de esa ferretería. Le escribís para preguntarle qué herramientas le cuesta conseguir. Anotás cuándo volver a escribirle.",
    label: "Una ferretería para contactar",
  },
];

function Visual({ stage, inline }: { stage: number; inline?: boolean }) {
  return (
    <figure className="story-art" data-stage={stage}>
      <Neighborhood stage={stage} detail={inline && stage === 2} />
      <figcaption><i aria-hidden="true" />{scenes[stage].label}</figcaption>
    </figure>
  );
}

export function ShopStory() {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(1);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const parts = Array.from(root.current.querySelectorAll<HTMLElement>("[data-part]"));
    const wide = window.matchMedia("(min-width: 901px)");
    let observer: IntersectionObserver | undefined;
    function setup() {
      observer?.disconnect();
      if (!wide.matches) return;
      const mid = Math.round(window.innerHeight / 2);
      const update = () => {
        const current = parts.findIndex(el => el.getBoundingClientRect().bottom >= mid);
        setStage(current < 0 ? parts.length - 1 : current);
      };
      observer = new IntersectionObserver(update, { rootMargin: `-${mid - 1}px 0px -${mid - 1}px 0px` });
      parts.forEach(el => observer!.observe(el));
      update();
    }
    setup();
    window.addEventListener("resize", setup);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", setup);
    };
  }, []);

  return (
    <div className="shop-story" ref={root}>
      <NeighborhoodArt />
      <div className="story-side"><Visual stage={stage} /></div>
      {scenes.map((scene, index) => (
        <div key={scene.title} className="story-part" data-part={index}>
          <h3>{scene.title}</h3>
          <p>{scene.copy}</p>
          {index === 1 && (
            <p className="story-count">De las {DIC.length} ferreterías del ejemplo, {clients} ya son clientes. <strong>{NO_CLIENTES.length} posibles clientes</strong></p>
          )}
          <div className="story-inline"><Visual stage={index} inline /></div>
        </div>
      ))}
    </div>
  );
}
