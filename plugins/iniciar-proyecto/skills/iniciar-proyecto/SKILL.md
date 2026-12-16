---
name: "iniciar-proyecto"
description: "Guía paso a paso para arrancar un proyecto nuevo con el SDLC nativo de IA (intent → spec → plan → PR por fases). Úsala al decir «iniciar proyecto», «proyecto nuevo con el SDLC» o al pedir un intent, spec o plan."
---

# Iniciar proyecto con el SDLC nativo de IA

Guía al usuario por las fases del SDLC nativo de IA. Cada fase produce un artefacto versionado (`intent/`, `AGENTS.md`, `.claude/`), se revisa en una PR contra `dev` y la decide el usuario.

## Cómo trabajar

- **Una fase cada vez.** Al empezar una fase, di en una línea en qué fase estás y qué artefacto sale. No pases a la siguiente sin que el usuario dé por buena (o fusione) la anterior.
- **Pregunta poco y en cerrado.** Solo lo que cambia el artefacto. Cada pregunta con opciones y una recomendada con su porqué. Varias a la vez, en tabla.
- **Pide el dato, no lo inventes.** Textos, cifras, claims o respuestas de FAQ que no estén en una fuente se piden al usuario.
- **Lee antes de escribir.** Fuentes, diseño y código de referencia se leen (o se inventarían con un agente de exploración) antes del spec, no después.
- **Si el usuario ya tiene parte hecha** (repo, intent…), detecta en qué fase está y empieza ahí. El triaje de la fase 0 dice qué se aprovecha.
- **Subagentes para leer y revisar, no para redactar.** Si hay varias fuentes (documentos, prototipo, código de referencia), un agente por fuente, en paralelo. El intent, el spec y el plan los redacta la conversación principal con el usuario.

## Reglas fijas (no se preguntan)

- Ramas `feature/<tema>` desde `origin/dev` actualizado; PR siempre contra `dev`. Nunca commit ni push directo a `main` ni `dev`, nunca `--force`, nunca tags.
- En el repo solo quedan `main` y `dev`. Las ramas fusionadas se borran, avisando antes al usuario.
- Un commit por artefacto: intent → spec → plan → código. Si la implementación se desvía, `plan.md` (o `spec.md`) se actualiza en el mismo commit.
- `dev` no pasa a `main` sin aprobación expresa del usuario. No fusionar una PR mientras Claude sigue trabajando en su rama.
- Datos: solo sintéticos en pruebas y ejemplos; nunca datos personales reales. Los `.env` no se leen ni se editan.
- Documentación: aplica la skill `documentacion-proyecto` (cada dato en un solo sitio, lo obsoleto se borra).
- Si Claude se equivoca dos veces en lo mismo, la corrección va a `AGENTS.md`.

## Fase 0 · Preparación

Pregunta (en una sola tabla):

1. Nombre del proyecto y del repo, cuenta u organización de GitHub y visibilidad (recomendado: privado).
2. Tipo: landing, web, app, integración, script…
3. Estilo visual: ¿aplica `mi-estilo-visual` u otra guía de diseño?
4. Fuente de partida: Excel, Figma, notas, documento… y si Claude puede leerla (conector o archivo en local). Si no, pide exportarla al repo o pegarla.
5. Código de referencia que se reutiliza (p. ej. otro proyecto propio).
6. ¿Las PR las abre Claude o el usuario? (recomendado: Claude la abre y da el enlace; el usuario fusiona).

Haz:

- **Triaje** de lo que ya existe, en una tabla que el usuario confirma: producto, requisitos, arquitectura, diseño (UI/UX) y plan de trabajo. Cada área queda como:
  - **Hecha:** se enlaza y se comprueba; no se rehace.
  - **Parcial:** se completa solo lo que falta.
  - **Falta:** se trabaja en su fase.
  - **No aplica:** se dice por qué y se omiten sus apartados.

  El triaje no crea archivos: el resultado se recoge en el intent, el spec y el plan. Si ya hay prototipo o diseño, saca de él pantallas, flujos y componentes, y pregunta solo lo que no muestra (errores, permisos, datos).
- Crear el repo con `main` y `dev` (un commit inicial en `main`, excepción consciente de arranque) y la carpeta `intent/`.
- Recordar al usuario el paso manual: protección de `main` y `dev` en GitHub (sin ella la regla es solo consultiva).

## Fase 1 · Planificar → `intent/intent.md`

1. El usuario describe el problema con sus palabras. Pregunta como un analista: alcance, usuarios, restricciones, criterio de éxito, qué queda fuera.
2. El intent guarda el **qué y el porqué**. Estructura, anclas, campos o SEO que traiga la fuente son diseño: van al spec.
3. Al leer la fuente, señala contradicciones (dominios, anclas, UTM, plazos) como preguntas.
4. Redacta con la plantilla, el usuario corrige, commit en `feature/intent` y PR contra `dev`. El merge lo pasa a Diseñar.

```markdown
# Intent: <título>

- **Estado:** pendiente de aprobación (el merge lo pasa a Diseñar)
- **Fuente:** <archivo, hoja, enlace>

## Problema
## Resultado propuesto
## Criterio de éxito
Medible: qué se mide y qué valor se espera.
## Usuarios y sistemas afectados
## Funcionalidades principales
Por prioridad (imprescindible / después). Historia de usuario solo si aclara el porqué.
## Restricciones
## Datos personales
Qué datos se tratan y dónde acaban. Regla: el intent nunca contiene datos reales.
## Decisiones
## Preguntas abiertas
## Fuera de alcance
```

## Fase 2 · Diseñar → `intent/spec.md`

1. Pregunta qué skills aplican y cárgalas: `mi-estilo-visual` o `frontend-design` para lo visual, `convenciones-web` si es web, `landing-page-copy`/`copy-edit` si hay copy.
2. Si el spec dice «igual que X», explora el código de X **ahora** (agente de exploración): qué tiene de verdad (tests, validación, colores, integraciones) y qué fallos trae. Copiar no es confiar.
3. Cruza las fuentes (intent, diseño, Excel, código de referencia) y lista los choques.
4. **El stack se decide aquí**, como decisión explícita del usuario, no en el plan.
5. Marca qué partes esperan diseño o datos: el plan no las construirá antes.
6. Presenta las preocupaciones en tabla con propuesta recomendada; las respuestas pasan a decisiones D<n>.
7. Antes de la PR, un subagente sin contexto de la conversación revisa el spec contra el intent: huecos, contradicciones y requisitos no verificables. Corrige lo claro y pregunta lo que sea decisión del usuario.
8. Commit en `feature/spec`, PR contra `dev`.

Los apartados de la plantilla que no apliquen según el triaje se omiten.

```markdown
# Spec: <título>

- **Intent:** intent/intent.md · **Estado:** listo para revisión
- **Skills aplicadas:** <lista con versión si la hay>

## 1. Requisitos
R1, R2… numerados y agrupados por bloque. Cada uno con su criterio de aceptación.
Incluye los no funcionales que apliquen: rendimiento, seguridad, accesibilidad, disponibilidad.
## 2. Diseño
### 2.1 Arquitectura
Stack (decisión Dn), frontend y backend, flujo de datos, estructura. Si aplican: API, autenticación y permisos, integraciones externas, infraestructura y hosting.
### 2.2 Interfaz
Enlace al diseño o prototipo si existe. Pantallas, flujos de usuario, componentes y sistema de diseño, estados (vacío, carga, error, éxito) y adaptación a móvil.
## 3. Restricciones del intent y cómo se cumplen
| Restricción | Cómo se cumple (R) |
## 4. Áreas de preocupación
| # | Preocupación | Propuesta | ¿Bloquea publicar? |
C1, C2… Incluye choques entre skills o fuentes.
## 5. Decisiones
D1, D2… con fecha.
## 6. Fuera de este spec
```

## Fase 3 · Construir: plan → `intent/plan.md`

1. **Obligatorio: el `plan.md` sale siempre del modo plan.** Entra en modo planificación con intent y spec antes de redactar nada; no escribas el plan fuera de él. Si el entorno no ofrece modo plan, díselo al usuario antes de empezar y no redactes el plan sin su visto bueno. Dentro del modo plan, lee el código (y la documentación oficial de las versiones actuales) antes de proponer.
2. Pide al usuario solo las 2–4 preguntas que cambian el plan (número de PR, hosting/DNS…).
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
Cada PR: archivos, dependencias (qué PR necesita antes), pruebas y verificación.
Una PR está terminada cuando cumple los criterios de aceptación de sus requisitos, pasa `npm run check` y la documentación está al día.
### Pasos manuales (fuera de las PR)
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
3. **Hooks** en `.claude/settings.json`:
   - `PreToolUse`: bloquear `.env` (salvo `.env.example`).
   - `PostToolUse` en Edit/Write: Prettier + ESLint del archivo editado.
   - `Stop`: aviso de documentación de `documentacion-proyecto`.
   - Los hooks son código: pruébalos con casos permitidos y bloqueados (incluidas rutas de Windows).

## Fase 6 · PR por funcionalidad

Para cada PR del plan:

1. Rama nueva desde `origin/dev` actualizado. Localiza el paso en `plan.md`.
2. Si el diseño contradice el spec, pregunta con opciones antes de maquetar y registra la respuesta como D<n>.
3. **En cada PR, solo pruebas rápidas:** `npm run check` (formato, lint, tipos y tests unitarios).
   - Mientras se itera, solo la prueba afectada; `npm run check` una vez al terminar.
   - Lógica separada del framework (`src/lib/`) con tests unitarios; integraciones externas siempre simuladas.
   - Nada de E2E, capturas ni axe, y no arrancar servidores ni `build` a mano, salvo que el usuario lo pida.
4. Revisión con subagentes en paralelo a la verificación: calidad del código y, si la PR toca datos personales o secretos, seguridad. Clasifica hallazgos en código / configuración / validación manual.
5. Commit, push y PR contra `dev` con la salida de las pruebas. Da el enlace y espera la fusión del usuario.

### Batería completa: una sola vez, antes de publicar

Con todas las PR del plan fusionadas en `dev`, sobre la vista previa (Vercel o el hosting decidido) y antes de proponer el paso a `main`. Los fallos se corrigen juntos en una PR y se repite solo lo que falló. Si hay interfaz web:

- E2E (Playwright) de los flujos principales, con helpers comunes para esperas e hidratación.
- Formularios: E2E sin JavaScript que compruebe que nada sale por la URL; `method` explícito.
- Capturas por ancho (320/390/768/1024/1440) y comprobación de desbordamiento.
- axe para accesibilidad y contraste, también en estados (hover, foco).

## Fase 7 · Cierre y mantenimiento

- Convierte los pendientes en decisiones cerradas: una tabla con opción recomendada y su porqué. Lo que dependa de terceros va a «Pasos manuales».
- Tras fusionar, propón borrar las ramas fusionadas (avisando antes).
- Cada mejora o problema tras publicar entra como un **nuevo intent**.
- Opcional: una nota breve por fase (qué funcionó, qué no, qué cambiar) si el usuario está documentando el aprendizaje.
