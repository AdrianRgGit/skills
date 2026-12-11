---
name: "documentacion-proyecto"
description: "Mantiene la documentación de cualquier proyecto mínima, sin duplicados y al día con el código (README.md, AGENTS.md, CLAUDE.md y docs/decisions/), e instala un hook que avisa cuando un cambio no la actualiza. Úsala al crear un proyecto, al escribir o revisar README, AGENTS.md o CLAUDE.md, cuando el usuario pida documentar algo del proyecto («apúntalo en el README», «actualiza el AGENTS.md», «añade una decisión») y al auditar o limpiar la documentación de un repositorio, aunque no mencione esta skill. No es para manuales, guías o informes dirigidos a usuarios finales: eso es un documento, no documentación del repositorio."
---

# Documentación de proyecto

Vale para cualquier proyecto: web, backend, scripts, infraestructura o automatizaciones. Las skills de convenciones de cada tipo de proyecto (p. ej. `convenciones-web`) se apoyan en esta para todo lo relativo a documentación.

## 1. Principio

**Solo se documenta lo que el código no dice**, y cada dato vive en un único sitio.

- Un documento desfasado es peor que ninguno: tanto las personas como los agentes se lo creen.
- Un AGENTS.md largo se cumple peor, porque cada línea compite por la atención del agente. Si una línea no se puede justificar, se quita.
- El historial está en git. Lo obsoleto se borra; no se archiva, no se tacha y no se marca como deprecado.

## 2. Qué va en cada documento

| Documento | Para quién | Contiene | No contiene |
|---|---|---|---|
| `README.md` | Personas | Qué es (1–2 líneas), requisitos, cómo arrancarlo, comandos principales, despliegue y un mapa de carpetas en pocas líneas | Detalle de funciones, listas de endpoints o componentes |
| `AGENTS.md` | Agentes | Solo lo específico del proyecto (§3) | Lo que ya dice el README o una skill, o lo que se deduce leyendo el código |
| `CLAUDE.md` | Claude Code | Únicamente `@AGENTS.md` (Claude Code lee `CLAUDE.md`, no `AGENTS.md`) | Nada más |
| `docs/decisions/NNN-titulo.md` | Ambos | Contexto, decisión y consecuencias de una decisión no evidente | El «cómo», que está en el código |
| `.env.example` | Ambos | Variables de entorno necesarias, con valores de ejemplo | Secretos reales |

- `docs/` no se crea por adelantado: solo cuando haya una decisión que registrar o el usuario pida un documento concreto.
- Si un documento necesita algo que ya está en otro, lo enlaza. No lo copia.
- Las notas de una rama o de una tarea en curso van en `CLAUDE.local.md` (ignorado por git), no en la documentación del proyecto.

## 3. Plantilla de AGENTS.md

Generarlo en la raíz. En monorepos, crear otro por workspace solo si ese workspace tiene reglas propias. Omitir las secciones que no aporten nada:

1. **Proyecto**: una línea de qué es y su stack. Para lo demás, enlace al README, sin repetirlo.
2. **Convenciones**: qué skill de convenciones sigue (si hay una) y, debajo, solo las excepciones o decisiones propias del proyecto.
3. **Arquitectura**: solo si no es evidente (qué hace cada parte y qué no puede depender de qué).
4. **Verificación**: qué comandos ejecutar antes de dar algo por terminado.
5. **Trampas conocidas**: errores que ya se han cometido en este repo y cómo evitarlos. Cada error repetido de un agente se trata como un bug del AGENTS.md.
6. **Documentación**: copiar literal el bloque de §4.

Las skills de convenciones pueden añadir otras secciones (p. ej. Git). Redactar cada regla de forma concreta y verificable, nombrando la alternativa en lugar de solo prohibir, y sin mayúsculas ni «IMPORTANTE».

Plantilla para `docs/decisions/NNN-titulo.md`: **Contexto** (qué problema había), **Decisión** (qué se eligió y qué se descartó) y **Consecuencias** (qué implica a partir de ahora). Si una decisión deja de valer, se reescribe o se borra; no se acumulan decisiones superadas.

## 4. Bloque «Documentación» (copiar literal en AGENTS.md)

```markdown
## Documentación
- Solo se documenta lo que el código no dice: qué es el proyecto, cómo arrancarlo y desplegarlo, convenciones propias y el porqué de decisiones no evidentes.
- Cada dato vive en un solo sitio: README.md (personas), AGENTS.md (agentes), docs/decisions/ (porqués). En los demás se enlaza, no se copia.
- Una tarea que cambie comandos, estructura, variables de entorno, despliegue o convenciones actualiza los documentos afectados en esa misma tarea.
- Lo obsoleto se borra: el historial está en git. Sin secciones «antes/ahora», tachados ni carpetas de archivo.
- No se crean documentos nuevos sin preguntar.
- Si un documento contradice al código o a lo observado en una prueba, se corrige o se borra. Un manual escrito leyendo el código no prueba que algo funcione.
- Al cerrar una funcionalidad, revisar la documentación con el subagente `documentador` si está disponible.
```

## 5. Hook de documentación

El bloque anterior es orientación; el hook lo hace obligatorio. Al final de cada turno revisa los cambios sin confirmar. Si hay archivos nuevos, borrados o renombrados, o cambios en manifiestos y configuración (`package.json`, `pyproject.toml`, `.env.example`, Dockerfile, Terraform, CI…), y no se ha tocado `README.md`, `AGENTS.md`, `CLAUDE.md` ni `docs/`, devuelve a Claude un aviso para que revise la documentación antes de terminar. Solo avisa una vez por conjunto de cambios y no entra en bucle (`stop_hook_active`).

Requisitos: el proyecto es un repositorio git y la máquina tiene Node.js (también en proyectos que no son de Node).

1. Copiar `scripts/checkDocsUpdated.mjs` de esta skill a `.claude/hooks/checkDocsUpdated.mjs` en el proyecto, sin modificarlo (es el mismo para todos los proyectos; si hay que cambiarlo, se cambia en la skill). Leerlo no hace falta salvo que haya que depurarlo.
2. Registrarlo en `.claude/settings.json` (si el archivo existe, añadir la entrada sin borrar lo demás):

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/checkDocsUpdated.mjs\"" }
        ]
      }
    ]
  }
}
```

Ambos archivos se versionan para que el hook se aplique a todo el equipo.

## 6. Flujos

**Proyecto nuevo**
- Crear `README.md`, `AGENTS.md` (§3), `CLAUDE.md` (solo `@AGENTS.md`) y el hook (§5). No crear `docs/`.

**Proyecto existente (primera vez)**
1. Leer toda la documentación (README, AGENTS.md, CLAUDE.md, `docs/` y equivalentes) y contrastarla con el código.
2. Presentar una tabla documento → problema (desfasado, duplicado, sobrante, contradice a otro, debería estar en otro sitio) → propuesta (corregir, fusionar en, mover a, borrar). Las carpetas de archivo (`docs/archive/` o similares) son candidatas a borrar.
3. Proponer recortar AGENTS.md a lo específico del proyecto, dejar CLAUDE.md solo con `@AGENTS.md`, añadir el bloque de §4 y el hook de §5. Ante contradicciones con reglas propias del proyecto, señalarlas y preguntar cuál prevalece.
4. No tocar nada sin confirmación. Después, informar qué se cambió y qué se verificó.

**El usuario pide documentar algo**
- Decidir con §2 dónde va. Si cabe en un documento existente, añadirlo ahí. Si exige un documento nuevo, proponerlo y preguntar antes de crearlo.
- Si lo que pide documentar se deduce leyendo el código, decirlo y proponer no documentarlo.

**Al cerrar una funcionalidad**
- Revisar la documentación afectada en la misma tarea, delegando en el subagente `documentador` si está disponible. Pasarle qué cambió y qué documentos revisar.
