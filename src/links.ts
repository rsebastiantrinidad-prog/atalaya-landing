// Destinos de los enlaces, según la página. La landing vive en "/" y la demo en "/demo/" (rutas relativas:
// funcionan igual en GitHub Pages, en `npm run dev` y abriendo `dist/`).

export type Page = "home" | "demo";

const WHATSAPP = "https://wa.me/5493513294903";
const MENSAJE = "Hola, quiero más información sobre Atalaya para mi zona.";

/** Enlace a WhatsApp con el mensaje ya escrito (el del chat flotante o el de siempre). */
export function whatsapp(texto = MENSAJE) {
  return `${WHATSAPP}?text=${encodeURIComponent(texto.trim() || MENSAJE)}`;
}

const CONTACT = whatsapp();

// WhatsApp se abre en otra pestaña: así la landing sigue abierta al volver.
export const EXTERNO = { target: "_blank", rel: "noopener noreferrer" } as const;

export function links(page: Page) {
  const home = page === "home" ? "" : "../";
  return {
    home: page === "home" ? "#inicio" : "../",
    how: `${home}#como-funciona`,
    demo: page === "home" ? "demo/" : "./",
    contact: CONTACT,
  };
}
