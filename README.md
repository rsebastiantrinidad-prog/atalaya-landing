# Atalaya · landing

Landing de Atalaya, inteligencia comercial territorial (antes "Radar de Leads"). Dirección visual "Barrio con vida", alineada con Brand Origin 1.1. Incluye:

- un barrio isométrico que se puede explorar con zoom;
- la demo de Distribuidora Ferromax (datos inventados), con 5 pestañas.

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
| `npm run build` | Versión final en `dist/` (chequea tipos antes) |
| `npm run preview` | Sirve la versión de `dist/` en http://localhost:5180 |

## Cómo está hecha

- **Vite + React 19 + TypeScript.**
- **Motion** (motion.dev) para las animaciones. `MotionConfig reducedMotion="user"`: si la persona pidió menos movimiento en su sistema, no hay desplazamientos ni escalas, solo fundidos.
- El hero muestra propuesta y barrio juntos en escritorio; en móvil prioriza titular y CTA antes de la escena, con las cifras de ejemplo visibles e identificadas.
- **DM Sans** (títulos, cifras y logotipo) y **Source Sans 3** (texto e interfaz), servidas desde el propio sitio con @fontsource, sin CDN.
- **Marca:** el logo (isotipo, microisotipo y logotipo) está dibujado en SVG en `src/brand.tsx`; el favicon es `public/favicon.svg`.
- **El barrio** (`src/iso/`) es SVG propio en proyección isométrica, sin librerías de mapas:
  - `city.ts`: manzanas, locales, calles y en qué local está cada comercio.
  - `IsoScene.tsx`: el dibujo.
  - `useCamera.ts`: la cámara.
  - `CityExplorer.tsx`: la interfaz.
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

- Los textos son los aprobados de `demo-RadarLeadProspect/landing/landing-radar-de-leads.html`.
- Se aplican las reglas acordadas: "apareció / ya no figura en Google Maps" en lugar de "abrió / cerró", y "Potencial de compra" × "Facilidad de contacto".

## Publicación

Cada push a `main` corre tests y build en GitHub Actions y publica en GitHub Pages:
https://rsebastiantrinidad-prog.github.io/landing_local_radar_lead/

## Si trabajás con agentes (Codex, Claude Code, Copilot)

Las reglas compartidas están en [AGENTS.md](AGENTS.md); `CLAUDE.md` solo lo importa.
