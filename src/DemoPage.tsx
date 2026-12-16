import { Demo } from "./demo/Demo";
import { EXTERNO, links } from "./links";
import { Footer } from "./sections/Footer";
import { Nav } from "./sections/Nav";
import { DemoProvider } from "./state";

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
            <p className="lead">Tocá una ferretería para ver si ya te compra y cómo contactarla.</p>
          </div>
        </section>
        <Demo />
        <div className="wrap demo-contact"><a className="btn btn--primary" href={L.contact} {...EXTERNO}>Pedí más información por WhatsApp</a></div>
      </main>
      <Footer page="demo" />
    </DemoProvider>
  );
}
