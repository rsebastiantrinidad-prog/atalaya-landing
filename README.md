# Atalaya · landing

Landing de Atalaya, inteligencia comercial territorial (antes "Radar de Leads"), alineada con Brand Origin 1.1. Son dos páginas:

- **La landing (`/`)** presenta Atalaya en tres pasos y muestra 15 comercios de distintos rubros. Después de la pregunta, una historia ilustrada acompaña a una distribuidora entre dos lunes.
- **La demo (`/demo/`)** ofrece cinco pestañas y permite seleccionar los 121 comercios del ejemplo.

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
- **La portada** usa una vista fija de Google Maps y tres pasos que se apilan en celular. El enlace de WhatsApp se configura en `src/links.ts`.
  - **Sin JavaScript también se lee:** el build arma la portada en el HTML (`src/entry-server.tsx` + `scripts/prerender.mjs`) y en el navegador se hidrata.
- **Dos páginas de Vite** (`index.html` y `demo/index.html`): la landing no descarga el código de la demo.
- **DM Sans** (títulos, cifras y logotipo) y **Source Sans 3** (texto e interfaz), servidas desde el propio sitio con @fontsource, sin CDN.
- **Marca:** el logo (isotipo, microisotipo y logotipo) está dibujado en SVG en `src/brand.tsx`; el favicon es `public/favicon.svg`.
- **Mapa** (`src/demo/PlanMap.tsx`) compartido entre ambas páginas. El fondo de Google Maps requiere conexión. Los puntos son ilustrativos, con ubicaciones inventadas. En pantallas chicas se agrupan los puntos cercanos.
- **Datos de la demo** (`src/data/demo.ts`): el mismo generador con semilla de la landing original. Siempre da 121 comercios, 45 clientes, 76 que no compran, 3 nuevos en Google Maps y 2 que ya no figuran. Los tests lo verifican.

## Decisiones de uso

- La vista es fija. Elegí un punto del mapa o usá el selector de la demo para abrir la ficha.
- **Tamaños mínimos:** controles de al menos 44 px y botones principales de 52 px.
- **Contraste:** el de la guía (WCAG AA).
- **Textos:** los mapas dicen que son ilustrativos y con datos inventados.

## Textos

- Se aplican las reglas acordadas: "apareció / ya no figura en Google Maps" en lugar de "abrió / cerró", y "Potencial de compra" × "Facilidad de contacto".

## Publicación

Cada push a `main` corre tests y build en GitHub Actions y publica en GitHub Pages:
https://rsebastiantrinidad-prog.github.io/landing_local_radar_lead/ (la demo, en `demo/`)

## Si trabajás con agentes (Codex, Claude Code, Copilot)

Las reglas compartidas están en [AGENTS.md](AGENTS.md); `CLAUDE.md` solo lo importa.
