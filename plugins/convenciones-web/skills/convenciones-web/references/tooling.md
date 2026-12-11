# Tooling: plantillas de configuración

Leer al crear un proyecto o al revisar su configuración (formato, lint, Node, tests, .gitignore).

- `.editorconfig`: utf-8, lf, 2 espacios, final newline, trim (excepto `.md`).
- `.prettierrc.json`: `{ "tabWidth": 2, "semi": true, "singleQuote": false, "trailingComma": "all", "endOfLine": "lf" }`.
- `.npmrc`: `save-exact=true` y `engine-strict=true`; versiones fijadas sin `^`.
- `.nvmrc` con la versión de Node; `engines` y `packageManager` en package.json.
- ESLint flat config (`eslint.config.mjs`): `@eslint/js` + `typescript-eslint`; en Next añadir `eslint-config-next/core-web-vitals` y `/typescript`.
- Tests (salvo que el proyecto ya use otro runner):
  - Lógica pura (formateadores, estado, esquemas Zod): `node --test tests/*.test.mjs`. Node (22.18+) ejecuta `.ts` sin compilar, pero no resuelve el alias `@/` ni los `paths` de tsconfig: importar el código desde los tests con rutas relativas y extensión (`../src/lib/formatters.ts`). Si el código a probar depende del alias, usar Vitest.
  - Componentes con interacción relevante: Vitest + Testing Library, solo cuando aporte valor.
  - Flujos críticos (formularios de contacto, alta, pago): Playwright en `tests/e2e/`.
  - Probar comportamiento, no detalles internos.
- `.gitignore`: node_modules, .next, out, dist, coverage, *.tsbuildinfo, *.log, .env, .env.* con `!.env.example`.
- Variables de entorno documentadas en `.env.example`.
