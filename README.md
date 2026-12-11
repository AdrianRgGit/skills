# skills

Marketplace de plugins con mis skills personales para Claude Code y Cowork. Cada skill es un plugin propio: se instala, actualiza y desinstala por separado.

## Plugins

| Plugin | Para qué | Se invoca con |
|---|---|---|
| `mi-estilo-visual` | Mi criterio creativo y gusto visual | `/mi-estilo-visual:mi-estilo-visual` |
| `convenciones-web` | Convenciones de código para Next.js, Astro y React | `/convenciones-web:convenciones-web` |
| `documentacion-proyecto` | Documentación mínima y al día, con hook de aviso | `/documentacion-proyecto:documentacion-proyecto` |
| `iniciar-proyecto` | Arranque de proyectos con el SDLC nativo de IA (intent → spec → plan → PR) | `/iniciar-proyecto:iniciar-proyecto` |

Claude las activa solas cuando tocan; el nombre completo solo hace falta para llamarlas a mano.

## Instalar

1. Añade el marketplace (una vez):
   - **Claude Code:** `/plugin marketplace add AdrianRgGit/skills`. Activa la actualización automática en `/plugin` → Marketplaces.
   - **Cowork:** Personalizar → Plugins → Añadir marketplace → `AdrianRgGit/skills`, con «Sincronizar automáticamente».
2. Instala solo los plugins que quieras:
   - **Claude Code:** `/plugin install <plugin>@mis-skills`, por ejemplo `/plugin install mi-estilo-visual@mis-skills`.
   - **Cowork:** elige el plugin en la lista del marketplace.

## Cambiar una skill

1. Edita `plugins/<plugin>/skills/<plugin>/SKILL.md`.
2. Sube `version` en `plugins/<plugin>/.claude-plugin/plugin.json`.
3. Commit y push.

## Añadir una skill nueva

1. Crea `plugins/<nombre>/skills/<nombre>/SKILL.md` y `plugins/<nombre>/.claude-plugin/plugin.json`.
2. Añade su entrada en `.claude-plugin/marketplace.json`.
