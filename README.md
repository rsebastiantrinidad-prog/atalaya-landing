# Atalaya · landing

Landing de Atalaya, inteligencia comercial territorial (antes "Radar de Leads"), alineada con Brand Origin 1.1. Son dos páginas:

- **La landing (`/`)**: una historia corta sobre un solo barrio ilustrado, que cambia a medida que se baja (guion: `atalaya-landing-scrollytelling-spec` v1.0). Portada, tres momentos (el punto ciego, el descubrimiento, la acción) y cierre.
- **La demo (`/demo/`)**: el barrio explorable con zoom y las 5 pestañas de Distribuidora Ferromax (datos inventados).

## Correrla en tu PC

Requisito: Node.js 20 o superior.

Doble clic en `iniciar.bat`. La primera vez instala lo necesario; después abre http://localhost:5180.

O desde una terminal en esta carpeta:

```powershell
npm install
npm run dev
```

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Servidor local en http://localhost:5180, con recarga al guardar |
| `npm test` | Tests: datos de la demo, barrio y comportamiento de la página |
| `npm run build` | Versión final en `dist/` (chequea tipos, arma las dos páginas y deja la portada ya armada en el HTML) |
| `npm run preview` | Sirve la versión de `dist/` en http://localhost:5180 |

## Cómo está hecha

- **Vite + React 19 + TypeScript.**
- **Motion** (motion.dev) para las animaciones. `MotionConfig reducedMotion="user"`: si la persona pidió menos movimiento en su sistema, no hay desplazamientos ni escalas, solo fundidos.
- **El relato** (`src/story/`): `Story.tsx` tiene los textos y decide la etapa; `TerritoryScene.tsx` dibuja el barrio y sus capas.
  - En escritorio el barrio queda fijo al costado (`position: sticky`) y un `IntersectionObserver` elige la etapa del bloque que cruza la mitad de la pantalla: `known`, `gap`, `discovery`, `action`, `resolved`. Ida y vuelta, sin trabajo en cada evento de scroll.
  - Cada etapa solo cambia capas por CSS (`data-stage`): colores y formas de los marcadores, la zona marcada y la leyenda. No hay zoom, video ni animaciones en bucle.
  - En móvil no hay barrio fijo: cada bloque trae su barrio en su etapa.
  - **Sin JavaScript también se lee:** el build arma la portada en el HTML (`src/entry-server.tsx` + `scripts/prerender.mjs`) y en el navegador se hidrata.
- **Dos páginas de Vite** (`index.html` y `demo/index.html`): la landing no descarga el código de la demo.
- **DM Sans** (títulos, cifras y logotipo) y **Source Sans 3** (texto e interfaz), servidas desde el propio sitio con @fontsource, sin CDN.
- **Marca:** el logo (isotipo, microisotipo y logotipo) está dibujado en SVG en `src/brand.tsx`; el favicon es `public/favicon.svg`.
- **El barrio** (`src/iso/`) es SVG propio en proyección isométrica, sin librerías de mapas:
  - `city.ts`: manzanas, locales, calles y en qué local está cada comercio.
  - `IsoScene.tsx`: el dibujo, con la torre de Atalaya en la plaza del medio.
  - `useCamera.ts`: la cámara.
  - `CityExplorer.tsx`: la interfaz del barrio explorable (en la demo).
  - La cámara mueve un solo contenedor con `transform`, la propiedad que el navegador anima sin repintar.
  - Hay tres niveles de detalle (lejos, medio, cerca). Se cambian por CSS, sin volver a dibujar.
- **Datos de la demo** (`src/data/demo.ts`): el mismo generador con semilla de la landing original. Siempre da 121 comercios, 45 clientes, 76 que no compran, 3 nuevos en Google Maps y 2 que ya no figuran. Los tests lo verifican.

## Decisiones de uso

- **Rueda del mouse:** sola, sigue haciendo scroll de la página. Para hacer zoom hay que usar Ctrl + rueda, así la página no "atrapa" el scroll.
- **En el celular:** un dedo hace scroll de la página. Para mover el barrio con el dedo se toca la mano.
- **Sin arrastrar:** todo se puede hacer con botones (+, −, ver toda la zona), con los chips de calles y con el teclado (+, −, 0 y flechas).
- **Tamaños mínimos:** controles de al menos 44 px y botones principales de 52 px.
- **Contraste:** el de la guía (WCAG AA).
- **Textos:** el barrio y el plano dicen que son ilustrativos y con datos inventados.

## Textos

- La landing sigue el guion `atalaya-landing-scrollytelling-spec` v1.0 (unas 200 palabras). La demo conserva los textos aprobados de `demo-RadarLeadProspect/landing/landing-radar-de-leads.html`.
- Se aplican las reglas acordadas: "apareció / ya no figura en Google Maps" en lugar de "abrió / cerró", y "Potencial de compra" × "Facilidad de contacto".

## Publicación

Cada push a `main` corre tests y build en GitHub Actions y publica en GitHub Pages:
https://rsebastiantrinidad-prog.github.io/landing_local_radar_lead/ (la demo, en `demo/`)

## Si trabajás con agentes (Codex, Claude Code, Copilot)

Las reglas compartidas están en [AGENTS.md](AGENTS.md); `CLAUDE.md` solo lo importa.
