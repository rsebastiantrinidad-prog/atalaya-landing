import { DIC } from "../data/demo";
import { LOT_OF } from "../iso/city";
import { IsoVignette } from "../iso/IsoVignette";
import { Reveal } from "../ui";

export function ForWho() {
  // un depósito con camionetas: la distribuidora mirando su zona
  const c: [number, number] = [56, 54];
  const ids = DIC.filter((d) => { const l = LOT_OF.get(d.id)!; return Math.hypot(l.x + 1.7 - c[0], l.y + 2.5 - c[1]) < 14; }).map((d) => d.id);
  return (
    <section className="band band--muted" id="para-quien" aria-labelledby="quien-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">Para quién</span>
          <h2 id="quien-title">Pensado para quien le vende a los comercios</h2>
        </Reveal>
        <div className="who">
          <Reveal as="article" className="who-main card">
            <div className="who-text">
              <h3>Distribuidoras mayoristas con vendedores de calle</h3>
              <p>Ferretería, materiales de construcción, alimentos, bebidas o limpieza. Equipos de 3 a 20 vendedores que viven de encontrar comercios, visitarlos y que no se les vayan.</p>
            </div>
            <IsoVignette center={c} width={22} height={300} pins={ids} pinScale={1.15} title="Una esquina del barrio con sus comercios marcados" />
          </Reveal>
          <Reveal as="article" className="who-other card" delay={0.08}>
            <h3>Productores de seguros</h3>
            <p>Que venden seguro integral de comercio y necesitan encontrar locales y ordenar renovaciones.</p>
          </Reveal>
          <Reveal as="article" className="who-other card" delay={0.16}>
            <h3>Agencias y consultores</h3>
            <p>Que venden servicios a negocios locales y quieren abrir cada charla con un dato del rubro.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
