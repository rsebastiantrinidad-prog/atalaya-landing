// Preguntas frecuentes: desplegables nativos (<details>), así se leen y se abren igual sin JavaScript.

const PREGUNTAS: [string, string[]][] = [
  ["¿Es para proveedores?", [
    "Sí. Es para empresas que les venden a comercios: distribuidoras, mayoristas, fabricantes y proveedores de productos o servicios.",
    "Si tus clientes son negocios con local, Atalaya te muestra cuáles de tu zona ya te compran y cuáles todavía no.",
  ]],
  ["¿En qué se diferencia de buscar en Google Maps?", [
    "Google Maps te muestra comercios de a uno y no sabe quién es tu cliente.",
    "Atalaya cruza tu lista de clientes con todos los comercios de la zona y te dice cuáles todavía no te compran y a quién conviene llamar primero, y por qué. También te avisa qué comercios aparecieron en Google Maps o ya no figuran desde el último relevamiento.",
  ]],
  ["¿Atalaya sabe si un comercio abrió o cerró?", [
    "Te dice si un comercio apareció en Google Maps o si ya no figura. Puede ser uno nuevo, uno que se mudó o uno que cambió de nombre.",
    "Eso lo confirma tu equipo, que conoce la zona.",
  ]],
];

export function Preguntas() {
  return (
    <section id="preguntas" className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Preguntas frecuentes</h2>
      <div className="faq-list">
        {PREGUNTAS.map(([pregunta, respuesta]) => (
          <details key={pregunta}>
            <summary>{pregunta}</summary>
            {respuesta.map((p) => <p key={p}>{p}</p>)}
          </details>
        ))}
      </div>
    </section>
  );
}
