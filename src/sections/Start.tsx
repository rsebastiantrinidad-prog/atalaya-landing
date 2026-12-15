import { Badge, Reveal } from "../ui";

const STEPS: [string, string][] = [
  ["Elegimos una zona y un rubro", "La que más te importa: donde querés crecer o donde sentís que estás perdiendo clientes."],
  ["Nos pasás tu lista de clientes", "Un Excel o CSV con nombre, teléfono o dirección alcanza. Si suma el vendedor y la fecha de la última compra, también te mostramos la cartera de cada uno y quién dejó de comprar. La usamos solo con tu permiso por escrito y nunca se mezcla con la de otra empresa."],
  ["Te mostramos tu espacio en blanco", "El mapa con quién te compra y quién no. Si te sirve, lo probamos un mes con tus vendedores."],
];

const NEXT: [string, string][] = [
  ["Vista del vendedor en el celular", "La lista del día y la ficha de cada comercio, en la mano, en la calle."],
  ["Registro de visitas por audio", "El vendedor graba un audio al salir del local y la ficha queda cargada con la fecha de seguimiento."],
  ["Aviso mensual de altas y bajas", "Hoy la comparación se pide cuando querés. Esto la va a mandar sola, todos los meses."],
];

const FAQ: [string, string][] = [
  ["¿De dónde salen los comercios del mapa?", "De Google Maps: los comercios que figuran ahí, con nombre, rubro, ubicación, teléfono, reseñas y presencia en la web. Un comercio que no está cargado en Maps no aparece en el radar. Tus datos de clientes los aportás vos."],
  ["¿Qué pasa con mi lista de clientes?", "Se usa solo para cruzarla con el mapa de tu zona, con tu autorización por escrito. No se comparte ni se mezcla con la de otras empresas."],
  ["¿Cómo sabe el radar que un comercio abrió o cerró?", "No lo sabe: compara qué comercios figuran en Google Maps entre un relevamiento y otro. Un comercio que aparece suele ser nuevo, pero puede ser uno que recién se registró. Uno que desaparece puede haber cerrado, haberse mudado o cambiado de nombre: por eso te lo marcamos para que lo confirmes."],
  ["¿Qué pasa si un cliente mío no aparece en el mapa?", "El radar te lo dice. Ese porcentaje de cobertura es parte del resultado: muestra qué tan bien está cargado tu rubro en tu zona."],
  ["¿Reemplaza a mi CRM?", "No hace falta. El radar se ocupa de encontrar y ordenar comercios y del seguimiento de prospectos. Si ya tenés un CRM, la lista de clientes sale de ahí."],
];

export function Start() {
  return (
    <section className="band" id="empezar" aria-labelledby="empezar-title">
      <div className="wrap">
        <Reveal className="section-head">
          <span className="eyebrow">Cómo empezamos</span>
          <h2 id="empezar-title">Empezamos con el mapa de una zona</h2>
          <p className="lead">Sin instalar nada y sin cargar datos a mano. Nosotros corremos el radar y te devolvemos el resultado.</p>
        </Reveal>
        <ol className="steps">
          {STEPS.map(([t, p], i) => (
            <Reveal as="li" key={t} className="step card" delay={i * 0.08}>
              <span className="step-n" aria-hidden="true">{i + 1}</span>
              <h3>{t}</h3>
              <p>{p}</p>
            </Reveal>
          ))}
        </ol>

        <div className="next-wrap">
          <Reveal><h3 className="sub-h">En desarrollo</h3></Reveal>
          <div className="next">
            {NEXT.map(([t, p], i) => (
              <Reveal as="article" key={t} className="next-item" delay={i * 0.06}>
                <Badge tone="muted">Próximamente</Badge>
                <h3>{t}</h3>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="faq" id="preguntas">
          <Reveal><h3 className="sub-h">Preguntas frecuentes</h3></Reveal>
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq-item">
              <summary><span>{q}</span><span className="faq-ic" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
