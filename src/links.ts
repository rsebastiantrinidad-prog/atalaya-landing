// Destinos de los enlaces, según la página. La landing vive en "/" y la demo en "/demo/" (rutas relativas:
// funcionan igual en GitHub Pages, en `npm run dev` y abriendo `dist/`).

export type Page = "home" | "demo";

// PENDIENTE: todavía no hay un canal de contacto real (formulario, WhatsApp o mail).
// Hasta tenerlo, "Conocer mi zona" lleva al cierre de la landing, donde se explica cómo empezamos.
const CONTACT = "#empezar";

export function links(page: Page) {
  const home = page === "home" ? "" : "../";
  return {
    home: page === "home" ? "#inicio" : "../",
    how: `${home}#como-funciona`,
    demo: page === "home" ? "demo/" : "./",
    contact: `${home}${CONTACT}`,
  };
}
