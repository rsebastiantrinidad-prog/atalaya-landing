# Instrucciones para agentes (Codex, Claude Code, Copilot)

Este archivo es la fuente única de reglas del proyecto. Lo leen Codex (`AGENTS.md`) y Claude Code (vía `CLAUDE.md`).
Si una regla cambia, se cambia **acá** y en el mismo commit que el código.

## Qué es este repo

- Solo la **landing** de Atalaya (antes "Radar de Leads"): Vite + React 19 + TypeScript + Motion.
- No va acá código del producto (LocalProspectRadar) ni de la demo con Leaflet (demo-RadarLeadProspect). Son repos separados.
- La landing se publica sola en GitHub Pages con cada push a `main`. **`main` siempre tiene que pasar tests y build.**

## Antes de commitear

```powershell
npm test
npm run build
```

`npm run build` incluye `tsc --noEmit`. Si algo falla, no se sube.

## Marca: Atalaya (Brand Origin 1.1)

- El nombre es **Atalaya**, sin artículo: "Atalaya cruza tu lista", nunca "el Atalaya". No usar "Radar de Leads" ni "el radar".
- Categoría: "inteligencia comercial territorial". Descriptor: "tu mapa de oportunidades comerciales".
- Es una marca independiente: no depende de otra empresa ni de un canal de venta.
- Evitar términos de vigilancia ("radar", "vigilar", "controlar", "rastrear", "espiar"). Atalaya observa para comprender, no para controlar.
- Logo en `src/brand.tsx`:
  - `Isotipo` (torre sobre manzana con comercio ámbar) y `Marca` (isotipo + "Atalaya") van en el menú y el pie;
  - `Microisotipo` es el favicon (`public/favicon.svg`, mismo dibujo);
  - la torre es el invariante: no deformar, recolorear ni agregarle almenas, ojos o miras.
- La paleta de marca ya son los tokens de `base.css`.

## Reglas de texto (no negociables)

- Español rioplatense, voseo ("tocá", "querés"). Frases cortas, sin jerga técnica para el cliente.
- **No mencionar "Driven By People"** en ningún lugar de la landing, README ni metadatos, hasta nuevo aviso.
- Atalaya no sabe si un comercio abrió o cerró. Para casos puntuales:
  - se dice "apareció en Google Maps" o "ya no figura en Google Maps";
  - no se dice "abrió", "cerró" ni "ya no aparece".
  - Solo los titulares generales pueden simplificar ("quién acaba de abrir").
- Titular del hero: lo define el dueño del proyecto. No cambiarlo sin pedido explícito.
- Cifra secundaria: "nuevos en Google Maps desde el último relevamiento".
- **Puntaje de la demo:** "Potencial de compra" × "Facilidad de contacto".
- **Clases de comercio:** "Visitar primero", "Vale la visita", "Fácil de contactar, compra chica", "Más adelante".
- **Columnas del tablero:** Por contactar, Contactado, Interesado, Visita agendada, Propuesta enviada, Cliente nuevo.
- **Filtro:** "Solo con celular".
- Todo lo ilustrativo dice que usa **datos inventados** (barrio, plano, demo). No inventar métricas ni testimonios ni promesas que el producto no cumple.
- "En desarrollo" queda separado de lo que ya existe.
- CTA principal: "Quiero el mapa de mi zona". CTA secundario: "Probar la demo".
  - El destino de contacto real está pendiente: hoy el CTA lleva a `#empezar`.

## Datos de la demo

- `src/data/demo.ts` replica el generador con semilla (mulberry32, s=42) de la landing original.
- **No cambiar** la semilla, el orden de los sorteos ni las listas: los números tienen que dar siempre lo mismo.
  - 121 comercios, 45 clientes (6 sin compras hace más de 60 días) y 76 no clientes.
  - 3 nuevos en Google Maps y 2 que ya no figuran.
  - Cobertura: 45 de 50 clientes.
- `src/data/demo.test.ts` lo verifica. Si un test de datos falla, el error está en el cambio, no en el test.

## Diseño

- **Tokens:** viven en `src/styles/base.css` (`:root`). No usar colores sueltos en componentes nuevos: agregar un token.
- **Semántica de color:**
  - verde azulado `--client`: te compra;
  - ámbar `--opportunity`: todavía no te compra (reservado: no usarlo para decorar);
  - gris `--inactive`: sin compras hace más de 60 días;
  - anillo punteado ámbar: nuevo en Google Maps.
- **Fuentes:** DM Sans para títulos, cifras y logotipo; Source Sans 3 para texto e interfaz. Se sirven locales (@fontsource), sin CDN.
- **Tema:** claro y con contraste WCAG AA.
- **Tamaños mínimos:** áreas táctiles de al menos 44 px; botones principales de al menos 48 px.
- **Movimiento:**
  - Animar solo `transform` y `opacity`, con duraciones de 150 a 250 ms en la interfaz.
  - Respetar `prefers-reduced-motion`; `MotionConfig reducedMotion="user"` ya está en `main.tsx`.
  - Nada de parallax, barridos permanentes ni scrolljacking: la rueda sola hace scroll de la página y el zoom del barrio va con Ctrl + rueda.
- Las ilustraciones (SVG del barrio) no llevan texto legible.

## Arquitectura del barrio (`src/iso/`)

- `city.ts` es el modelo:
  - manzanas, locales y calles;
  - en qué local está cada comercio;
  - la proyección `iso()`.
- `IsoScene.tsx` dibuja; es estático y está memorizado.
- `useCamera.ts` mueve la cámara.
  - Escribe el `transform` **directo en el DOM**, no por `style` de Motion: con StrictMode, el encuadre inicial no se pintaba.
  - Las escalas de zoom son fijas (`STREET_SCALE`, `SHOP_SCALE`); el nivel de detalle depende de la escala real (`lodFor`).
- **Niveles de detalle:** se cambian por CSS con `data-lod` = far, mid o near, sin volver a renderizar React.
- **Pines:**
  - La posición va en el atributo `transform` del SVG.
  - Las animaciones de los pines usan la propiedad CSS `translate`, nunca `transform`, que pisaría la posición.
  - El tamaño en pantalla se mantiene con `--pin-k`.
- Todo lo que se hace arrastrando tiene alternativa con botones y teclado:
  - teclas +, −, 0 y flechas;
  - chips de calles;
  - lista de comercios.

## Accesibilidad

- No poner `role="listitem"` (ni otros roles) a un `<button>`: pierde su semántica de botón. Usar `<ul><li><button>`.
- Las pestañas siguen el patrón WAI-ARIA: flechas, Home y End, `aria-selected`, `aria-controls`.
- Las cifras que cambian se anuncian con `aria-live` donde corresponde.

## Git y trabajo con varios agentes

- Antes de empezar: `git pull`. Después de terminar: tests, build, commit y push. No dejar cambios a medias sin commitear.
- Un agente por vez sobre el mismo archivo. Si otro agente cambió algo que no entendés, preguntá antes de revertirlo.
- Commits chicos, con un mensaje que diga qué cambió para el usuario.
- Autor: el usuario del repo. Cada herramienta agrega su línea `Co-authored-by`.
- Nunca `push --force` a `main`.
- **Auditorías:** reportar los hallazgos primero. No reescribir textos ni cambiar estas reglas como parte de una auditoría sin pedido explícito.
