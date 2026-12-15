import { BAJAS, BOARD_INICIAL, BY_ID, DIC } from "../data/demo";
import { LOT_OF } from "../iso/city";
import { IsoVignette } from "../iso/IsoVignette";
import { Icon, Reveal } from "../ui";

function centerOf(id: number): [number, number] {
  const l = LOT_OF.get(id)!;
  return [l.x + l.w / 2, l.y + l.d / 2];
}

/** Comercios a menos de `r` unidades de un punto. */
function near([x, y]: [number, number], r: number) {
  return DIC.filter((d) => {
    const [a, b] = centerOf(d.id);
    return Math.hypot(a - x, b - y) < r;
  }).map((d) => d.id);
}

export function Problem() {
  // escena 1: alrededor del centro de la zona, solo se ven tus clientes; el resto es "no sé"
  const c1: [number, number] = [38, 38];
  const clientes = near(c1, 16).filter((id) => BY_ID[id].st !== "no");
  // escena 2: el cliente que ya no figura en Google Maps, con su persiana baja
  const baja = BAJAS[0];
  const c2 = centerOf(baja.id);
  // escena 3: el prospecto que lleva días sin novedad
  const late = BOARD_INICIAL.find((b) => b.late)!;
  const c3 = centerOf(late.id);

  return (
    <section className="band" id="problema" aria-labelledby="problema-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">El problema</span>
          <h2 id="problema-title">Hoy el territorio vive en la cabeza de cada vendedor</h2>
          <p className="lead">Casi ninguna distribuidora puede responder con un número cuántos comercios del rubro hay en su zona y a cuántos les vende. Sin ese número, se prospecta a ojo.</p>
        </Reveal>
        <div className="pains">
          <Reveal as="article" className="pain card">
            <IsoVignette center={c1} width={22} height={300} pins={clientes} title="Una parte del barrio donde solo están marcados tus clientes">
              <div className="pain-tag"><span className="q">?</span>¿Y el resto de los locales?</div>
            </IsoVignette>
            <div className="pain-body">
              <h3>No sabés el tamaño de la torta</h3>
              <p>Conocés a tus clientes, pero no a los comercios que nunca te compraron ni dónde están.</p>
            </div>
          </Reveal>
          <Reveal as="article" className="pain card" delay={0.08}>
            <IsoVignette center={c2} width={16} height={300} title="Un local con la persiana baja">
              <div className="pain-tag pain-tag--muted"><Icon name="clock" size={16} />Te enterás semanas después</div>
            </IsoVignette>
            <div className="pain-body">
              <h3>Te enterás tarde de lo que cambia</h3>
              <p>Un local que abre o un cliente que cierra llega a tus oídos cuando el vendedor pasa por la puerta, si pasa.</p>
            </div>
          </Reveal>
          <Reveal as="article" className="pain card" delay={0.16}>
            <IsoVignette center={c3} width={16} height={300} pins={[late.id]} title="Un comercio prospecto sin seguimiento">
              <div className="pain-tag pain-tag--muted"><Icon name="alert" size={16} />"Te llamo la semana que viene"</div>
            </IsoVignette>
            <div className="pain-body">
              <h3>El seguimiento se pierde</h3>
              <p>La visita quedó en "te llamo la semana que viene" y nadie volvió a llamar.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
