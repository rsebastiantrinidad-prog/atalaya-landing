# Instrucciones para agentes (Codex, Claude Code, Copilot)

Este archivo es la fuente única de reglas del proyecto. Lo leen Codex (`AGENTS.md`) y Claude Code (vía `CLAUDE.md`).
Si una regla cambia, se cambia **acá** y en el mismo commit que el código.

## Qué es este repo

- Solo la **landing** de Atalaya (antes "Radar de Leads"): Vite + React 19 + TypeScript + Motion. Dos páginas:
  - `/` (`index.html`, `src/App.tsx`): la landing narrativa;
  - `/demo/` (`demo/index.html`, `src/DemoPage.tsx`): el mapa de comercios de distintos rubros y la demo de 5 pestañas.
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
  - `Isotipo` (torre sobre manzana con comercio ámbar) y `Marca` (isotipo + "Atalaya" + descriptor "Inteligencia comercial territorial") van en el menú y el pie;
  - `Microisotipo` es el favicon (`public/favicon.svg`, mismo dibujo);
  - la torre es el invariante: no deformar, recolorear ni agregarle almenas, ojos o miras.
- La paleta de marca ya son los tokens de `base.css`.

## Estructura de la landing (propuesta de tres pasos)

- **Una sola historia, un territorio, una llamada principal.** Solo: portada, tres momentos y cierre, más encabezado y pie mínimos.
  - Portada: qué es Atalaya y para quién. Se entiende sin hacer scroll.
  - Momentos: "Elegí dónde vender" → "Encontrá posibles clientes" → "Decidí a quién llamar".
  - Cierre: después de la pregunta «¿Cuántos comercios de tu zona todavía no te compran?», una historia gráfica breve sigue dos lunes de una distribuidora. La historia condensa el círculo de Dan Harmon sin explicar el método al visitante.
- **No agregar secciones** (tarjetas de funcionalidades, comparativas, jornada de trabajo, tipos de cliente, preguntas frecuentes, testimonios, roadmap). Si algo no ayuda a entender qué oportunidad hay y qué hacer con ella, se saca.
- **No incrustar la demo** en la landing (ni tablero, ni filtros, ni el barrio explorable): va en `/demo/`.
- Voz externa y observadora: sin personajes, nombres de personas, diálogos ni testimonios inventados. La torre no habla.
- No condicionar el mensaje a vendedores de calle ni a visitas presenciales. Evitar "mercado" y "cartera" en el texto para clientes. Sin jerga (leads, scoring, scraping, pipeline, IA, algoritmos).
- **Mecánica:** una vista fija de Google Maps en la portada, con marcadores ilustrativos seleccionables. Tres pasos conectados sin tarjetas, juntos en escritorio y tablet, en columna en celular. En el relato, la ilustración conceptual queda fija al costado en escritorio y sigue el flujo del texto en pantallas chicas. Sin video ni animaciones en bucle.
- **Sin JavaScript se tiene que leer igual:** el build prearma la portada (`src/entry-server.tsx`, `scripts/prerender.mjs`) y `main.tsx` hidrata. No usar `initial` de Motion con opacidad 0 en la landing.

## Reglas de texto (no negociables)

- Español rioplatense, voseo ("tocá", "querés"). Frases cortas, sin jerga técnica para el cliente.
- **No mencionar "Driven By People"** en ningún lugar de la landing, README ni metadatos, hasta nuevo aviso.
- Atalaya no sabe si un comercio abrió o cerró. Para casos puntuales:
  - se dice "apareció en Google Maps" o "ya no figura en Google Maps";
  - no se dice "abrió", "cerró" ni "ya no aparece".
  - Solo los titulares generales pueden simplificar ("quién acaba de abrir").
- Titular del hero: lo define el dueño del proyecto. No cambiarlo sin pedido explícito.
- Cifra secundaria (en la demo): "nuevos en Google Maps desde el último relevamiento".
- Cifras del relato: **76** comercios fuera de la cartera · 121 identificados · 45 clientes identificados en el mapa, siempre con la nota de ejemplo ilustrativo.
- **Puntaje de la demo:** "Potencial de compra" × "Facilidad de contacto".
- **Clases de comercio:** "Visitar primero", "Vale la visita", "Fácil de contactar, compra chica", "Más adelante".
- **Columnas del tablero:** Por contactar, Contactado, Interesado, Visita agendada, Propuesta enviada, Cliente nuevo.
- **Filtro:** "Solo con celular".
- Todo lo ilustrativo dice que usa **datos inventados** (barrio, plano, demo), junto a cada ejemplo; el pie no lo repite. No inventar métricas ni testimonios ni promesas que el producto no cumple.
- "En desarrollo" queda separado de lo que ya existe.
- Menú: "Cómo funciona", "Ver demo" y el botón "Conocer mi zona".
- CTA principal del cierre y la demo: "Pedí más información por WhatsApp". Secundario: "Ver la demo". En la portada: "Cómo funciona" y "Ver demo".
  - El enlace de WhatsApp se define solo en `src/links.ts` (`whatsapp(texto)`), y siempre abre en otra pestaña (`EXTERNO`).
- **Chat flotante** (`src/sections/ChatFlotante.tsx`, en las dos páginas): botón chico abajo a la derecha que sigue el scroll.
  - Es la única excepción a "la torre no habla": firma "Atalaya", sin nombre de persona, y solo pregunta y deriva a WhatsApp. No simula respuestas ni promete tiempos.
  - Saluda una vez por visita (8 s), se cierra con Escape y sin JavaScript es un enlace a WhatsApp.
  - Lo que escribe la persona va tal cual como mensaje de WhatsApp; no se guarda ni se manda a ningún otro lado.
- Confianza: "Para empezar, no tenés que instalar nada." y "Usamos tu lista de clientes solo con tu autorización y para el análisis acordado."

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
  - Nada de parallax, barridos permanentes ni scrolljacking: la rueda sola hace scroll de la página.
- Las ilustraciones (SVG del barrio) no llevan texto legible.

## Mapa de la portada y la demo

- `src/demo/PlanMap.tsx` comparte la vista fija de Córdoba. Los marcadores usan coordenadas inventadas y se agrupan cuando falta espacio. La demo ofrece un selector de comercios como alternativa.
- `src/iso/` aporta la torre de marca al relato ilustrado. El explorador anterior sigue fuera de ambas páginas.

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
