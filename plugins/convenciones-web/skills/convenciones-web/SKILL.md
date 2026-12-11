---
name: "convenciones-web"
description: "Convenciones de código del usuario para proyectos Next.js, Astro o React: estructura de carpetas, nomenclatura, Tailwind, formularios (React Hook Form + Zod), SEO, accesibilidad, tooling y AGENTS.md. Úsala siempre que se cree, modifique o revise código de una web o app en Next.js, Astro o React, aunque la tarea sea pequeña o no mencione convenciones: crear un componente, una página o un formulario, añadir una ruta, maquetar con Tailwind, tocar metadatos, sitemap o robots, configurar ESLint o Prettier, montar un proyecto nuevo o revisar una PR web. Cubre estructura y código; la identidad visual (colores, tipografías, tono) la aporta `mi-estilo-visual` o la guía de diseño del proyecto, que se usan junto a esta."
---

# Convenciones web (Next.js · Astro · React)

Aplicarlas al crear un proyecto nuevo o al modificar uno existente. Su objetivo es que cualquier persona o agente encuentre cada cosa donde espera y que los proyectos del usuario se parezcan entre sí, para poder pasar de uno a otro sin reaprender.

## Reglas de trabajo del usuario (siempre)

- No ejecutar comandos de git salvo petición explícita o que el `AGENTS.md` del proyecto fije su propio flujo de Git (ver §7, apartado Git); en ese caso, prevalece el del proyecto.
- Al terminar una tarea, no ejecutar `npm run build` ni arrancar servidores salvo petición explícita. Sí se pueden ejecutar format, lint, typecheck y tests si corresponde.
- Antes de tocar nada en un proyecto existente: leer `AGENTS.md` (raíz y del frontend), `package.json`, tsconfig y componentes vecinos. Respetar gestor de paquetes y lockfile.
- En proyectos existentes, no reorganizar carpetas ajenas al cambio pedido. Si la estructura difiere mucho, proponer la migración y preguntar antes de mover archivos.
- No generar el árbol completo por adelantado: crear carpetas y archivos solo cuando tengan una responsabilidad concreta. Si se reserva una carpeta, usar `.gitkeep` y retirarlo al añadir el primer archivo real.

## 1. Estructura raíz

### Proyecto solo frontend

```text
<proyecto>/
├── AGENTS.md            Solo lo específico del proyecto (ver §7)
├── CLAUDE.md            Solo `@AGENTS.md`, para que Claude Code cargue las reglas
├── README.md            Qué es, cómo arrancarlo y desplegarlo
├── .claude/             settings.json + hooks/checkDocsUpdated.mjs (ver §7)
├── docs/decisions/      Solo cuando haya una decisión que registrar (ver §7)
├── public/
├── scripts/             Automatizaciones de desarrollo (.mjs)
├── src/
├── tests/
├── .editorconfig  .prettierrc.json  .prettierignore  .npmrc  .nvmrc  .gitignore
├── eslint.config.mjs
├── tsconfig.json
└── package.json
```

### Proyecto con frontend + backend (monorepo npm workspaces)

```text
<proyecto>/
├── AGENTS.md
├── CLAUDE.md            Solo `@AGENTS.md`
├── README.md
├── .claude/             settings.json + hooks/checkDocsUpdated.mjs (ver §7)
├── docs/decisions/      Solo cuando haya una decisión que registrar (ver §7)
├── frontend/            App (Next.js / Astro / React) + su propio AGENTS.md
├── backend/             Persistencia, lógica de negocio, permisos, integraciones privadas
│   ├── src/<dominio>/   repository.ts, schema.ts, context.ts, config.ts, index.ts…
│   ├── src/lib/<servicio>/   client.ts, config.ts (supabase, ai…)
│   ├── scripts/
│   ├── supabase/migrations/  YYYYMMDDHHMMSS_snake_case.sql
│   └── tests/
├── packages/shared/     Contratos/tipos comunes, sin deps de navegador ni servidor
│   └── src/{<dominio>.ts, index.ts}
├── scripts/             Supervisor de dev y sus tests (scripts/tests/)
├── tsconfig.base.json   Base estricta compartida
├── eslint.config.mjs
└── package.json         workspaces + un único package-lock.json
```

- Paquetes con scope: `@<proyecto>/frontend`, `@<proyecto>/backend`, `@<proyecto>/shared`.
- El backend expone entradas públicas por dominio en `exports` (`"./usage": "./src/usage/dashboard.ts"`); el frontend importa `@<proyecto>/backend/<dominio>` y no rutas internas, para que el backend pueda reorganizarse por dentro sin romper el frontend.
- Scripts raíz: `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `format`, `format:check`, `check` (= format:check + lint + typecheck), delegando con `--workspace`.

## 2. Estructura de `src/` (común a los tres frameworks)

```text
src/
├── <rutas del framework>     (ver §3)
├── components/
│   ├── ui/                   Primitivas sin lógica de negocio: CustomButton, CustomInput, CustomDialog…
│   │   └── customButton/CustomButton.tsx
│   ├── common/               Compartido entre áreas: nav, header, providers, theme, seo, pageTransition
│   │   └── nav/{Nav.tsx, NavItem.tsx, navItems.ts}
│   └── <area>/               Área funcional del producto (camelCase)
│       └── <feature>/        Funcionalidad (camelCase)
│           ├── FeatureName.tsx          Componente principal
│           ├── FeatureSubpart.tsx       Subcomponentes con responsabilidad propia
│           ├── FeatureName.module.css   (solo si hace falta, ver §5)
│           ├── useFeatureName.ts        Hooks locales
│           ├── featureSchema.ts         Esquema Zod del formulario
│           ├── FeatureContext.ts / FeatureProvider.tsx
│           ├── featureState.ts / formatters.ts   Utilidades locales
│           └── types.ts
├── data/                     Contenido estático, opciones, textos, demos tipados (no estado persistente)
├── lib/<dominio>/            Utilidades y adaptadores independientes del JSX (lib/seo/, lib/auth/server.ts, lib/cn.ts)
├── assets/                   Recursos importados por código, SVG como componente, fuentes locales
└── styles/ o app/globals.css Tokens y estilos base centralizados
```

Patrón de referencia: `src/components/<area>/<feature>/<ComponentName>.tsx`. Todo lo de una funcionalidad vive junto (colocation) en lugar de repartirse en carpetas globales `hooks/`, `types/`, `utils/` por tipo de archivo: así un cambio en una funcionalidad toca una sola carpeta y borrarla no deja restos por el proyecto.

Criterio de ubicación: primitiva sin producto → `ui/`; usada por varias áreas → `common/`; resto → `<area>/<feature>/`. Hooks y tipos se quedan locales hasta que haya reutilización real.

## 3. Adaptación por framework

Respetar siempre los nombres de archivo impuestos por el framework.

### Next.js (App Router)

```text
src/
├── app/
│   ├── layout.tsx  page.tsx  globals.css  icon.svg  not-found.tsx  error.tsx
│   ├── sitemap.ts  robots.ts
│   ├── <route>/page.tsx              kebab-case en segmentos de URL (update-password/)
│   ├── api/<recurso>/route.ts        Adaptadores HTTP finos que delegan en backend/lib
│   └── <dominio>Actions.ts           Server actions ("use server"): authActions.ts, usageActions.ts
├── proxy.ts / middleware.ts
└── components/ data/ lib/ assets/
```
- Páginas: solo componen componentes y adaptan datos.
- Server actions devuelven `ActionResult<T>` (`{ ok: true, data } | { ok: false, message }`) con mensajes en el idioma del producto.
- `"use client"` solo en fronteras interactivas; no añadir sufijo `Client` a los nombres.
- Alias `@/*` → `./src/*`.

### Astro

```text
src/
├── pages/                index.astro, <ruta>.astro, api/<recurso>.ts, robots.txt.ts
├── layouts/              BaseLayout.astro (PascalCase)
├── components/           mismo esquema ui/ common/ <area>/<feature>/
│   └── <area>/<feature>/FeatureName.astro | FeatureName.tsx (islas)
├── content/              Colecciones de contenido + content.config.ts
├── styles/global.css     Tokens
├── data/ lib/ assets/
```
- Componentes `.astro` en PascalCase igual que los `.tsx`.
- Islas interactivas (React) en la misma carpeta de la funcionalidad, con `client:*` mínimo necesario.

### React (Vite)

```text
src/
├── main.tsx  App.tsx
├── pages/ o routes/      <RouteName>Page.tsx o según el router
├── components/           mismo esquema ui/ common/ <area>/<feature>/
├── styles/globals.css
├── data/ lib/ assets/
```
- Providers globales en `components/common/<responsabilidad>/` (ThemeProvider.tsx, ThemeContext.ts, useTheme.ts).

## 4. Nomenclatura

| Elemento | Regla | Ejemplo |
|---|---|---|
| Carpetas de áreas y funcionalidades | camelCase, en inglés | `agentCatalog/agentCard/` |
| Componentes y su archivo | PascalCase | `AgentCard.tsx` |
| Estilos locales (excepción) | Componente + `.module.css` | `AgentCard.module.css` |
| Hooks | `use` + PascalCase | `useAgentSelection.ts` |
| Contextos y providers | Responsabilidad + sufijo | `OfficeContext.ts`, `OfficeProvider.tsx` |
| Esquemas de formulario | camelCase + `Schema` | `contactSchema.ts` |
| Datos y utilidades | camelCase | `navItems.ts`, `formatters.ts` |
| Tipos locales | `types.ts` en la funcionalidad | `officeScene/types.ts` |
| Tipos e interfaces | PascalCase | `AgentSummary`, `AgentCardProps` |
| Variables, funciones, props | camelCase | `selectedAgent`, `onSelect` |
| Constantes fijas | UPPER_SNAKE_CASE | `MAX_VISIBLE_AGENTS`, `SITE_URL` |
| Recursos públicos | kebab-case | `agent-idle.webp`, `svgs/logo-principal.svg` |
| Segmentos de URL | kebab-case | `update-password/` |
| Server actions (Next) | `<dominio>Actions.ts` | `outcomeActions.ts` |
| Scripts y tests | camelCase + `.mjs` / `.test.mjs` | `generateOfficeArt.mjs`, `usage.test.mjs` |
| Migraciones SQL | timestamp + snake_case | `20261010000100_company_and_work.sql` |
| Decisiones | `NNN-` + kebab-case `.md` | `docs/decisions/001-supabase-auth.md` |

- Identificadores en inglés; textos visibles en el idioma del producto.
- `Custom` como prefijo solo para primitivas de `ui/`; componentes de negocio con nombre funcional (`ConversationPanel`).
- Nombres que digan qué hacen en lugar de `Component1`, `helpers2`, `misc/` o `utils.ts` genéricos, que acaban acumulando código sin relación.
- Nombre de archivo = nombre del componente. Export por defecto para componentes; exports con nombre para utilidades, tipos y contextos.
- `index.ts` solo si aporta una API pública clara (paquetes, módulos de backend, `lib/seo/`).
- Imports: alias `@/` entre áreas; rutas relativas solo entre archivos vecinos de la misma funcionalidad.

## 5. Estilos, código y tooling

**Estilos (Tailwind)**
- Clases de Tailwind inline en el propio componente (`className` / `class`). No extraerlas a CSS ni usar `@apply` para estilos de un solo componente.
- Solo va a `globals.css` lo que se aplica globalmente: tokens (`@theme`), `@font-face`, estilos base de `html`/`body`/elementos, y utilidades o capas realmente compartidas por toda la app.
- Usar siempre clases base de la escala de Tailwind (`p-4`, `text-sm`, `rounded-lg`, `w-1/2`, colores del `@theme`…). Si el valor exacto no existe, elegir primero el valor de la escala más cercano o añadir un token semántico en `@theme` si se va a reutilizar.
- Forzar (valores arbitrarios `w-[37px]`, `bg-[#hex]`, variantes arbitrarias `[&>li]:…` o el modificador `!` de importancia) solo cuando no haya alternativa base razonable. Los colores de marca van siempre como token en `@theme`, no como `bg-[#hex]`, para poder cambiarlos en un solo sitio y que el modo oscuro funcione.
- CSS Modules (`Componente.module.css`) solo como excepción para lo que Tailwind no expresa bien: keyframes complejos, selectores muy elaborados o estilos de librerías de terceros. En proyectos existentes que ya usen CSS Modules, mantenerlos y no migrarlos salvo petición.
- Tokens centralizados en `globals.css` (Tailwind v4: bloque `@theme` con nombres semánticos `--color-paper`, `--color-ink`…).
- Orden de clases manual por líneas de breakpoint: base, `sm:`, `md:`, `lg:`, `xl:`; dentro de cada línea: tamaño, espaciado, layout, alineación, tipografía, visuales, estados, efectos. No instalar `prettier-plugin-tailwindcss` (rompe este orden).
- Clases condicionales con un helper (`cn` = `clsx` + `tailwind-merge`, en `src/lib/cn.ts`) en vez de concatenar strings. Variantes con `data-*` (`data-tone="primary"` + `data-[tone=primary]:…`) o un mapa de variantes tipado.
- Valores dinámicos (posiciones, colores calculados) vía variables CSS en `style` y la clase que las consume (`style={{ "--x": `${x}px` }}`), nunca generando nombres de clase dinámicos (`bg-${color}-500` no funciona).
- Si una combinación de clases se repite en varios sitios, extraer un componente (`ui/` o `common/`), no una clase CSS.
- Modo oscuro: definir colores semánticos en `@theme` (`--color-surface`, `--color-ink`, `--color-line`…) y redefinir sus valores para oscuro en `globals.css` (bajo `@media (prefers-color-scheme: dark)` o, si hay selector manual, `@custom-variant dark (&:where(.dark, .dark *));` + `.dark { … }`). Los componentes usan solo `bg-surface text-ink`, sin repetir `dark:` en cada elemento. Reservar `dark:` para excepciones puntuales (una imagen, una sombra concreta).
- Animaciones: transiciones y animaciones simples con utilidades de Tailwind (`transition`, `animate-*`, `motion-safe:`/`motion-reduce:`); secuencias complejas con GSAP + `useGSAP` dentro de la funcionalidad. Respetar `prefers-reduced-motion`.

**Iconos y SVG**
- Iconos genéricos: `lucide-react` (import individual: `import { Check } from "lucide-react"`), con tamaño y color mediante clases (`size-5 text-ink`).
- SVG propios (logos, ilustraciones): en `public/svgs/` con nombre kebab-case (`logo-principal.svg`) y servidos con `<img>` / `next/image`. Solo si necesita heredar color (`currentColor`) o animarse, convertirlo en componente en `src/assets/` (`MainLogo.tsx`).
- Iconos decorativos con `aria-hidden="true"`; los que transmiten significado, con `aria-label` o texto oculto.

**Fuentes**
- Archivos `.woff2`, `font-display: swap`, máximo 2 familias y solo los pesos usados.
- Next.js: `next/font` (`next/font/google` o `next/font/local` con los archivos en `src/assets/fonts/`), exponiendo la variable CSS en `<html>` y mapeándola en `@theme` (`--font-sans: var(--font-dm-sans)`).
- Astro y React (Vite): paquetes `@fontsource-variable/<fuente>` (o `@fontsource/<fuente>`) importados en el layout/entrada; si la fuente es propia, `public/fonts/<Familia>/` + `@font-face` en `globals.css`. En ambos casos mapear en `@theme` (`--font-sans`, `--font-display`).

**Formularios**
- React Hook Form + Zod + `@hookform/resolvers/zod`.
- Esquema junto a la funcionalidad: `<feature>/<nombre>Schema.ts` exportando `contactSchema` y `type ContactValues = z.infer<typeof contactSchema>`. Mensajes de error en el idioma del producto.
- Reutilizar el mismo esquema en el servidor (server action, `route.ts`, endpoint de Astro) para validar de nuevo: nunca fiarse solo de la validación del cliente.
- `CustomInput`, `CustomTextArea`, `CustomCheckbox`… de `ui/` aceptan `ref` y props nativas para funcionar con `register`; reciben `error` y lo muestran con `aria-invalid` y `aria-describedby`.
- Estados: deshabilitar envío mientras `isSubmitting`, mostrar éxito y error del servidor.

**Textos e idiomas**
- Un solo idioma: textos cortos directamente en el componente; listas, tarjetas, FAQs o contenido repetido en `src/data/<tema>.ts` tipado.
- Varios idiomas: `messages/<locale>.json` y la solución estándar de cada framework (Next: `next-intl`; Astro: i18n nativo con rutas `/[locale]/`; React: `react-i18next`). Decidirlo al inicio del proyecto, no a posteriori.

**Accesibilidad mínima**
- `<html lang>` correcto, un único `<h1>` por página y jerarquía de encabezados sin saltos.
- Enlace "Saltar al contenido principal" en el layout hacia `#main-content`.
- Contraste AA (4.5:1 en texto normal), objetivos táctiles de al menos 44×44 px, foco visible (`focus-visible:`), navegación completa con teclado.
- `alt` descriptivo en imágenes informativas y `alt=""` en decorativas; `label` asociado a cada campo.
- Respetar `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`).

**Código**
- TypeScript estricto (`strict`, `noUncheckedIndexedAccess`), props explícitas, sin `any`; validar datos externos (Zod) en los límites.
- Secretos, permisos y lógica de negocio fuera del cliente; rutas del framework = adaptadores.
- HTML semántico, foco visible, teclado, etiquetas accesibles.
- Estados de carga, error, vacío y éxito cuando aplique.
- Limpiar listeners, timers y suscripciones; derivar en lugar de duplicar estado.
- Comentarios breves solo para decisiones no evidentes.

**Tooling**
- Plantillas de `.editorconfig`, Prettier, `.npmrc`, `.nvmrc`, ESLint, tests y `.gitignore` en `references/tooling.md`. Leerlo al crear un proyecto, al tocar su configuración o al escribir tests; para el resto de tareas no hace falta.

## 6. SEO

Todo el SEO vive centralizado en `src/lib/seo/` y las páginas solo piden su configuración por clave; un único `ROUTES` es la fuente de verdad para enlaces, sitemap, robots y metadatos. **Leer `references/seo.md` antes de crear o tocar metadatos, sitemap, robots, Open Graph, JSON-LD o rutas de una web pública**: tiene la estructura de `src/lib/seo/`, las reglas comunes y la adaptación a Next.js, Astro y React.

## 7. AGENTS.md y documentación

Todo lo relativo a documentación (qué va en cada documento, plantilla de AGENTS.md, bloque «Documentación», hook y auditoría) está en la skill `documentacion-proyecto`. **Cargarla siempre que esta skill cree un proyecto, genere o revise README, AGENTS.md o CLAUDE.md, o audite la documentación.** Aquí solo se añade lo propio de webs:

- En la sección **Convenciones** del AGENTS.md: «Sigue la skill `convenciones-web`» y, debajo, solo las excepciones del proyecto (p. ej. «usa CSS Modules», «tests con Vitest»).
- En monorepos, `frontend/AGENTS.md` solo si el frontend tiene reglas propias.
- Sección **Git** del AGENTS.md (adaptar nombres de ramas y despliegues al proyecto):
  - Cada tarea va en una rama nueva creada desde `origin/dev` actualizado, con nombre descriptivo (`002-formulario-contacto`, `docs-…`).
  - Commit y push solo en esa rama. Nunca directamente a `dev` ni a `main`, nunca con `--force` y nunca tags (si un tag despliega, decirlo).
  - El PR contra `dev` lo abre el usuario y la fusión la decide él; el agente le da el enlace.
  - Tras la fusión, la rama se borra solo si el usuario lo pide.
  - `dev` no pasa a `main` sin aprobación expresa del usuario.
  - Indicar qué ramas despliegan y a qué entorno.
- En proyectos existentes, añadir si procede un apartado **Migración pendiente** con las diferencias respecto a esta skill que aún no se han aplicado, para no presentar como hecho lo que todavía no lo está. Se borra cuando la migración termina.

## 8. Flujo de aplicación

**Proyecto nuevo**
1. Confirmar framework, si lleva backend (monorepo), si es multidioma y gestor de paquetes si no está claro (una sola pregunta).
2. Crear la estructura raíz, el tooling (`references/tooling.md`), la documentación y el hook según la skill `documentacion-proyecto` (con lo propio de webs de §7) y, si es web pública, `src/lib/seo/` con sitemap y robots (`references/seo.md`); en `src/` solo lo mínimo que exija el framework más las piezas pedidas. No crear `docs/`.
3. Instalar dependencias con versiones exactas. No hacer build ni arrancar el servidor.

**Proyecto existente (primera vez que se aplica la skill)**
1. Leer AGENTS.md (si existe), configs y estructura actual.
2. Mapear diferencias con este esquema y presentarlas en una tabla (actual → propuesto).
3. En la misma propuesta, aplicar el flujo «Proyecto existente» de la skill `documentacion-proyecto` (auditoría de la documentación, AGENTS.md, CLAUDE.md y hook), añadiendo lo propio de webs de §7: Convenciones, Git y Migración pendiente. AGENTS.md recortado: lo que ya cubre esta skill no se copia.
4. No crear ni modificar documentación sin la confirmación del usuario.
5. No mover ni renombrar archivos sin confirmación. Desde ese momento, todo lo nuevo sigue estas convenciones.
6. Si se confirma una reorganización: aplicarla, actualizar imports y ejecutar typecheck/lint/tests disponibles; actualizar el apartado **Migración pendiente** del AGENTS.md.
7. Informar qué se verificó realmente.

**Proyecto existente (siguientes veces)**
- Leer el AGENTS.md del proyecto y seguirlo; aplicar solo lo pedido.