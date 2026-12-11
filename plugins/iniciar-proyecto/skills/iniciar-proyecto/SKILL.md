---
name: "iniciar-proyecto"
description: "Guía paso a paso para arrancar un proyecto nuevo con el SDLC nativo de IA (intent → spec → plan → PR por fases). Úsala al decir «iniciar proyecto», «proyecto nuevo con el SDLC» o al pedir un intent, spec o plan."
---

# Iniciar proyecto con el SDLC nativo de IA

Guía al usuario por las fases del SDLC nativo de IA tal como se aplicaron en `neural-enterprise/landing-neurorrehabilitacion-madrid` (ejemplo real: `intent/`, `AGENTS.md`, `.claude/`). Cada fase produce un artefacto versionado, se revisa en una PR contra `dev` y la decide el usuario (PO).

## Cómo trabajar

- **Una fase cada vez.** Al empezar una fase, di en una línea en qué fase estás y qué artefacto sale. No pases a la siguiente sin que el usuario dé por buena (o fusione) la anterior.
- **Pregunta poco y en cerrado.** Solo lo que cambia el artefacto. Cada pregunta con opciones y una recomendada con su porqué. Varias a la vez, en tabla.
- **Pide el dato, no lo inventes.** Textos, cifras, claims o respuestas de FAQ que no estén en una fuente se piden al usuario.
- **Lee antes de escribir.** Fuentes, diseño y código de referencia se leen (o se inventarían con un agente de exploración) antes del spec, no después.
- **Si el usuario ya tiene parte hecha** (repo, intent…), detecta en qué fase está y empieza ahí.

## Reglas fijas (no se preguntan)

- Ramas `feature/<tema>` desde `origin/dev` actualizado; PR siempre contra `dev`. Nunca commit ni push directo a `main` ni `dev`, nunca `--force`, nunca tags.
- En el repo solo quedan `main` y `dev`. Las ramas fusionadas se borran, avisando antes al usuario.
- Autor de commits y PR: `aramirez-neural`. Sin `Co-Authored-By`, firmas de Claude ni enlaces de sesión.
- Un commit por artefacto: intent → spec → plan → código. Si la implementación se desvía, `plan.md` (o `spec.md`) se actualiza en el mismo commit.
- `dev` no pasa a `main` sin aprobación expresa del usuario. No fusionar una PR mientras Claude sigue trabajando en su rama.
- Datos: solo sintéticos en pruebas y ejemplos; nunca datos reales de pacientes, residentes ni empleados (RGPD art. 9, LOPDGDD). Los `.env` no se leen ni se editan.
- Documentación: aplica la skill `documentacion-proyecto` (cada dato en un solo sitio, lo obsoleto se borra).
- Si Claude se equivoca dos veces en lo mismo, la corrección va a `AGENTS.md`.

## Fase 0 · Preparación

Pregunta (en una sola tabla):

1. Nombre del proyecto y del repo, y organización de GitHub (por defecto `neural-enterprise`, privado).
2. Tipo: landing, web, app interna, integración, script…
3. Marca o línea (Neural, Intensive, NeuralKids, Mentalia, FJIMB) → skill de marca que aplica.
4. Originador y PO. Issue de `gestion-demanda` asociada, si existe.
5. Fuente de partida: Excel, Figma, correo, documento… y si Claude puede leerla (conector o archivo en local). Si no, pide exportarla al repo o pegarla.
6. Código de referencia que se reutiliza (p. ej. otra web del grupo).
7. ¿Las PR las abre Claude o el usuario? (recomendado: Claude la abre y da el enlace; el usuario fusiona).

Haz:

- Crear el repo con `main` y `dev` (un commit inicial en `main`, excepción consciente de arranque) y la carpeta `intent/`.
- Recordar al usuario los pasos manuales: protección de `main` y `dev` en GitHub (sin ella la regla es solo consultiva) y CODEOWNERS.

## Fase 1 · Planificar → `intent/intent.md`

1. El usuario describe el problema con sus palabras. Pregunta como un analista: alcance, usuarios, restricciones, criterio de éxito, qué queda fuera.
2. El intent guarda el **qué y el porqué**. Estructura, anclas, campos o SEO que traiga la fuente son diseño: van al spec.
3. Al leer la fuente, señala contradicciones (dominios, anclas, UTM, plazos) como preguntas.
4. Redacta con la plantilla, el usuario corrige, commit en `feature/intent` y PR contra `dev`. El merge lo pasa a Diseñar.

```markdown
# Intent: <título>

- **Originador:** <nombre (área)>
- **Product Owner:** <nombre>
- **Issue:** <gestion-demanda#n o «—»>
- **Estado:** pendiente de aprobación del PO (el merge lo pasa a Diseñar)
- **Fuente:** <archivo, hoja, enlace>

## Problema
## Resultado propuesto
## Criterio de éxito
## Usuarios y sistemas afectados
## Restricciones
## Datos personales y de salud
Qué datos se tratan, cuáles son de categoría especial (art. 9) y dónde acaban. Regla: el intent nunca contiene datos reales.
## Decisiones del PO
## Preguntas abiertas
## Fuera de alcance
```

## Fase 2 · Diseñar → `intent/spec.md`

1. Pregunta qué skills aplican y cárgalas: marca (`neural`, `neural-intensive`…), `convenciones-web` si es web, `landing-page-copy`/`copy-edit` si hay copy, `seguridad-compliance` si hay datos personales.
2. Si el spec dice «igual que X», explora el código de X **ahora** (agente de exploración): qué tiene de verdad (tests, validación, colores, integraciones) y qué fallos trae. Copiar no es confiar.
3. Cruza las fuentes (intent, diseño, Excel, código de referencia) y lista los choques.
4. **El stack se decide aquí**, como decisión explícita del PO, no en el plan.
5. Marca qué partes esperan diseño o datos: el plan no las construirá antes.
6. Presenta las preocupaciones en tabla con propuesta recomendada; las respuestas pasan a decisiones D<n>.
7. Commit en `feature/spec`, PR contra `dev`.

```markdown
# Spec: <título>

- **Intent:** intent/intent.md · **Estado:** listo para revisión del PO
- **Skills aplicadas:** <lista con versión si la hay>

## 1. Requisitos
R1, R2… numerados y agrupados por bloque. Cada uno verificable.
## 2. Diseño
Arquitectura, stack (decisión Dn), flujo de datos, estructura, adaptación a móvil.
## 3. Restricciones del intent y cómo se cumplen
| Restricción | Cómo se cumple (R) |
## 4. Áreas de preocupación
| # | Preocupación | Propuesta | Responsable | ¿Bloquea publicar? |
C1, C2… Incluye choques entre skills o fuentes. Responsables con nombre (DPD, Sistemas, Dirección asistencial, Comunicación…).
## 5. Decisiones del PO
D1, D2… con fecha y con quién hay que comentarlas al cierre.
## 6. Fuera de este spec
```

## Fase 3 · Construir: plan → `intent/plan.md`

1. **Obligatorio: el `plan.md` sale siempre del modo plan.** Entra en modo planificación con intent y spec antes de redactar nada; no escribas el plan fuera de él. Si el entorno no ofrece modo plan, díselo al usuario antes de empezar y no redactes el plan sin su visto bueno. Dentro del modo plan, lee el código (y la documentación oficial de las versiones actuales) antes de proponer.
2. Pide al usuario solo las 2–4 preguntas que cambian el plan (número de PR, quién configura hosting/DNS…).
3. Interroga el plan: qué puede romper, paso más arriesgado, alternativas descartadas. Itera hasta que alguien sin la conversación pueda implementarlo.
4. Commit en `feature/plan`, PR contra `dev`.

```markdown
# Plan: <título>

## 1. Contexto
## 2. Stack y base de partida
Qué se toma del código de referencia y qué se corrige al copiarlo.
## 3. Orden del trabajo: N PR desde `dev`
### PR 1 · `feature/andamiaje`: proyecto, memoria y hooks
### PR n · `feature/<tema>`: <qué> (R…)
Cada PR: archivos, pruebas y verificación.
### Pasos manuales del PO (fuera de las PR)
## 4. Trazabilidad requisito → PR
## 5. Datos
Qué datos personales viajan y adónde, con qué datos se prueba (solo sintéticos), qué entornos se tocan.
## 6. Riesgos y alternativas descartadas
## 7. Bloqueos de publicación
Cada uno con su guard en el build cuando sea posible.
## 8. Verificación de extremo a extremo
```

## Fases 4 y 5 · PR 1: andamiaje, memoria y hooks

En una sola PR (`feature/andamiaje`), un commit por bloque:

1. **Andamiaje** según `convenciones-web` (o el stack decidido), con versiones comprobadas contra su documentación, no supuestas. Un comando único `npm run check` (formato, lint, tipos y tests).
2. **Memoria:** `AGENTS.md` corto (menos de una página) y `CLAUDE.md` con solo `@AGENTS.md`. Sigue `documentacion-proyecto`. Solo lo que no dicen las skills ni el código:
   - Proyecto (una línea) y enlace al README.
   - Requisitos y plan: dónde están, y «antes de cada tarea localiza su paso en `plan.md`».
   - Convenciones: «sigue las skills X e Y» + excepciones de este proyecto.
   - Arquitectura no evidente.
   - Datos personales: destino, datos sintéticos de prueba, secretos.
   - Verificación: comandos y cuándo ejecutar cada uno.
   - Git: las reglas fijas de esta skill.
   - Trampas conocidas (se va llenando).
3. **Hooks** en `.claude/settings.json` (toma como base los de la landing):
   - `PreToolUse`: bloquear `.env` (salvo `.env.example`).
   - `PostToolUse` en Edit/Write: Prettier + ESLint del archivo editado.
   - `Stop`: aviso de documentación de `documentacion-proyecto`.
   - Los hooks son código: pruébalos con casos permitidos y bloqueados (incluidas rutas de Windows).

## Fase 6 · PR por funcionalidad

Para cada PR del plan:

1. Rama nueva desde `origin/dev` actualizado. Localiza el paso en `plan.md`.
2. Si el diseño contradice el spec, pregunta con opciones antes de maquetar y registra la respuesta como D<n>.
3. Ciclo de retroalimentación antes de dar nada por terminado:
   - Lógica separada del framework (`src/lib/`) con tests unitarios; integraciones externas siempre simuladas.
   - E2E (Playwright) con helpers comunes desde el principio para esperas e hidratación.
   - Formularios: E2E sin JavaScript que compruebe que nada sale por la URL; `method` explícito.
   - Capturas por ancho (320/390/768/1024/1440) dentro de la suite y comprobación de desbordamiento; axe para contraste, también en estados (hover, foco).
   - Mientras se itera, solo la prueba afectada; batería completa **una vez** al final. No arrancar servidores ni `build` a mano salvo que se pida.
   - **En cada PR solo `npm run check` (formato, lint, tipos y tests unitarios).** Las E2E, las capturas por ancho y la revisión de accesibilidad (axe) se hacen **una sola vez al final**, sobre la vista previa de Vercel, antes de publicar. Así no se pierde tiempo en pruebas pesadas en cada PR.
4. Revisión con subagentes en paralelo a la verificación: código web y datos sensibles (obligatoria si la PR toca datos personales). Clasifica hallazgos en código / configuración / validación de un responsable.
5. Commit, push y PR contra `dev` con la salida de las pruebas. Da el enlace y espera la fusión del usuario.

## Fase 7 · Cierre y mantenimiento

- Convierte los pendientes en decisiones cerradas: una tabla con opción recomendada y su porqué. Lo que dependa de terceros va a «Pasos manuales del PO».
- Si hay preguntas para otras personas, ofrece la skill `dudas-proyecto`.
- Tras fusionar, propón borrar las ramas fusionadas (avisando antes).
- Cada mejora o problema tras publicar entra como un **nuevo intent**.
- Opcional: una nota breve por fase (qué funcionó, qué no, qué cambiar) si el usuario está documentando el aprendizaje.