# SEO

Leer junto con §6 de SKILL.md. Todo el SEO vive centralizado en `src/lib/seo/` y las páginas solo piden su configuración por clave.

```text
src/lib/seo/
├── index.ts            Barrel: re-exporta config, tipos, urls y metadata
├── types.ts            PageSEO { title?, description?, keywords? }, PageConfig
├── urls.ts             absoluteUrl(path), brandUrl(brand, ...segments)
├── metadata.ts         rootMetadata (layout) + metadataFor(key) (páginas)   ← Next
├── jsonLd.ts           Datos estructurados (recomendado)
└── config/
    ├── site.ts         SITE_URL, SITE_NAME, LANG, LOCALE, TITLE_TEMPLATE, FAVICON,
    │                   OG_IMAGE (1200×630 + alt), ROOT_SEO, DEFAULT_SEO, BRAND_SITES
    ├── routes.ts       ROUTES (clave → ruta, `as const`), RouteKey, INDEXABLE_ROUTES,
    │                   NOINDEX_ROUTE_KEYS, PENDING_ROUTES; datos fijos (CONTACT, SOCIAL)
    └── pages.ts        PAGE_CONFIG: Partial<Record<RouteKey, { seo?: PageSEO }>>
```

**Reglas comunes**
- Un único `ROUTES` como fuente de verdad: enlaces, sitemap, robots y metadatos lo usan; no escribir rutas a mano en componentes.
- Cada página tiene su entrada en `PAGE_CONFIG` con `title` (sin el nombre del sitio; lo añade `TITLE_TEMPLATE`), `description` de 120-160 caracteres y `keywords` opcionales. Si falta, se usa `DEFAULT_SEO`.
- `TITLE_TEMPLATE` = `${SITE_NAME} | %s`. La home usa su título completo sin plantilla. Open Graph y Twitter reciben el título ya compuesto.
- Páginas indexables: `canonical` absoluta y `og:url`. Páginas en `NOINDEX_ROUTE_KEYS` (404, error, gracias, áreas privadas): `robots: { index: false, follow: true }` y sin canonical.
- `INDEXABLE_ROUTES` solo con rutas que existan y deban indexarse (un sitemap con 404 frena el rastreo). Rutas aún no creadas en `PENDING_ROUTES`, nunca enlazadas.
- Imagen OG por defecto en `public/media/seo/open-graph-<marca>.jpg` (1200×630) reutilizada en todas las páginas salvo que una defina la suya.
- `robots`: permitir `/`, bloquear `/api/` y las rutas noindex, y apuntar al sitemap absoluto.
- `sitemap`: generado desde `INDEXABLE_ROUTES`; home `priority: 1` / `weekly`, resto `0.7` / `monthly`.
- Datos estructurados JSON-LD (recomendado): `src/lib/seo/jsonLd.ts` con `organizationJsonLd()` en el layout y, si aplica, `localBusiness`, `faqPage` o `breadcrumbList` en las páginas correspondientes, inyectados con `<script type="application/ld+json">`.

### Next.js (App Router)
- `app/layout.tsx`: `export const metadata = rootMetadata;` (`metadataBase`, `title.default/template`, icons, openGraph, robots con `googleBot`, `alternates.canonical`) y `<html lang={LANG}>`.
- Cada `page.tsx`: `export const metadata: Metadata = metadataFor("clave");` (o `generateMetadata` si depende de parámetros dinámicos, partiendo de `metadataFor` y sobrescribiendo).
- `app/sitemap.ts` y `app/robots.ts` con `MetadataRoute`, usando `absoluteUrl` e `INDEXABLE_ROUTES`.
- Recordar que Next reemplaza el bloque `openGraph` completo por página: componerlo siempre entero en `metadataFor`.

### Astro
- Misma carpeta `src/lib/seo/config/*`, `types.ts`, `urls.ts`. En lugar de `metadata.ts`, `seo.ts` con `seoFor(key)` que devuelve `{ title, description, keywords, canonical?, noindex, ogImage, ogTitle }` con las mismas reglas.
- `src/components/common/seo/Seo.astro`: recibe ese objeto y pinta `<title>`, `meta description`, `canonical`, `robots`, Open Graph y Twitter, más el JSON-LD.
- `src/layouts/BaseLayout.astro` acepta la prop `seo` y usa `<Seo {...seo} />`; cada página: `<BaseLayout seo={seoFor("servicios")}>`.
- `site: SITE_URL` en `astro.config.mjs`. Sitemap con `@astrojs/sitemap` filtrando con `INDEXABLE_ROUTES` (o endpoint propio `src/pages/sitemap.xml.ts`), y `src/pages/robots.txt.ts` generado desde la config.

### React (Vite)
- Misma `src/lib/seo/` con `seoFor(key)` como en Astro.
- Componente `src/components/common/seo/Seo.tsx` que renderiza `<title>`, `<meta>` y `<link rel="canonical">` (React 19 los eleva al `<head>` automáticamente); se usa al inicio de cada página.
- `robots.txt` y `sitemap.xml` generados por `scripts/generateSeoFiles.mjs` a partir de la config y escritos en `public/`.
- Al ser SPA, avisar de que el SEO es limitado: si la web necesita posicionar, recomendar prerenderizado o migrar a Astro/Next.
