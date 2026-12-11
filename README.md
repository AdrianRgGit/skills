# mis-skills

Marketplace de plugins con mis skills personales para Claude Code y Cowork.

## Skills

| Skill | Para qué |
|---|---|
| `mi-estilo-visual` | Mi criterio creativo y gusto visual |
| `convenciones-web` | Convenciones de código para Next.js, Astro y React |
| `documentacion-proyecto` | Documentación mínima y al día, con hook de aviso |

Se invocan con el prefijo del plugin: `/mis-skills:mi-estilo-visual`.

## Instalar

- **Claude Code:** `/plugin marketplace add <usuario>/mis-skills` y luego `/plugin install mis-skills@mis-skills`. Activa la actualización automática en `/plugin` → Marketplaces.
- **Cowork:** Personalizar → Plugins → Añadir marketplace → `<usuario>/mis-skills`, con «Sincronizar automáticamente».

## Cambiar una skill

1. Edita `plugins/mis-skills/skills/<skill>/SKILL.md`.
2. Sube `version` en `plugins/mis-skills/.claude-plugin/plugin.json`.
3. Commit y push.
