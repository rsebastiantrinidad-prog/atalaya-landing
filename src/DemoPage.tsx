import { Demo } from "./demo/Demo";
import { CityExplorer } from "./iso/CityExplorer";
import { links } from "./links";
import { Footer } from "./sections/Footer";
import { Nav } from "./sections/Nav";
import { DemoProvider, useDemo } from "./state";

function Explorer() {
  const { openInDemo } = useDemo();
  return <CityExplorer onOpenInDemo={openInDemo} />;
}

/** La demo, en su propia página: el barrio explorable y las cinco pestañas, con datos inventados. */
export function DemoPage() {
  const L = links("demo");
  return (
    <DemoProvider>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav page="demo" />
      <main id="contenido">
        <section className="demo-intro" aria-labelledby="demo-page-title">
          <div className="wrap">
            <a className="back-link" href={L.home}><span aria-hidden="true">←</span> Volver a la portada</a>
            <h1 id="demo-page-title">Demo de Atalaya</h1>
            <p className="lead">Una distribuidora de ejemplo y su zona, con datos inventados. Recorré el barrio, abrí la ficha de un comercio y probá las herramientas.</p>
            <Explorer />
          </div>
        </section>
        <Demo />
      </main>
      <Footer page="demo" />
    </DemoProvider>
  );
}
