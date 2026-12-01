---
name: doc-keeper
description:
  Redacta y revisa la documentación de un repositorio según la convención arc42 (arquitectura, ADR, guías y README).
  Aplica reglas de redacción (sin registro de conversaciones ni histórico, decisiones en firme, precisión, valor y tono
  técnico profesional) y comprueba la coherencia con el código. Úsala al crear, actualizar, revisar, auditar o validar
  documentación, al trabajar con secciones arc42 o decisiones de arquitectura, y cuando un cambio de código obliga a
  actualizar la documentación. Writes and reviews repository documentation (arc42 architecture docs, ADRs, guides,
  README); use it when writing, updating, reviewing, auditing or validating docs, or when a code change requires
  updating them.
---

# Documentación

Esta skill tiene dos modos que aplican las mismas reglas: **redacción**, que crea o actualiza documentación, y
**revisión**, que produce un informe de hallazgos sobre documentación existente.

## Referencias

| Archivo                                                      | Contenido                                                                                                       | Cuándo se carga                                                      |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [references/document-types.md](references/document-types.md) | Tipos de documento (arquitectura, guía, README raíz y README de paquete): reconocimiento, contenido y fronteras | Siempre, en los dos modos                                            |
| [references/arc42.md](references/arc42.md)                   | Convención estructural, contenido de cada sección y ADR                                                         | Al ubicar contenido nuevo y al revisar documentación de arquitectura |
| [references/criteria.md](references/criteria.md)             | Reglas de redacción y coherencia, con ejemplos, señales de detección y falsos positivos                         | Siempre, en los dos modos                                            |
| [references/report.md](references/report.md)                 | Plantilla del informe, severidad y salida de la autorrevisión                                                   | Al presentar el resultado de una revisión                            |

## Reglas de actuación

- Verifica en el repositorio cada afirmación antes de escribirla o de darla por correcta. Cita la evidencia como
  `archivo:línea`.
- No documentes contenido que el código no respalde ni decisiones de negocio. Detente y consulta al usuario.
- En el modo revisión no modifiques archivos. Aplica solo las correcciones cuyos identificadores apruebe el usuario.
- En el modo redacción modifica solo los archivos de documentación necesarios. No reescribas contenido ajeno a la
  petición; si detectas problemas en él, infórmalos.
- Escribe en el idioma de la documentación existente y sigue sus convenciones de forma (encabezados, tablas, numeración)
  cuando cumplan estas reglas.
- Usa las herramientas de formato del repositorio y respeta sus exclusiones. Si no hay ninguna configurada, indícalo.

## Localizar la documentación

- **Archivos candidatos:** Markdown versionado o nuevo no ignorado por Git
  (`git ls-files --cached --others --exclude-standard '*.md'`). Quedan fuera las dependencias, los artefactos generados,
  la configuración de agentes y skills, los `CHANGELOG` y los documentos de terceros.
- **Documentación de arquitectura:** el directorio que contiene archivos `NN-nombre.md` numerados como las secciones de
  arc42 y un índice (`README.md` o `index.md`). Busca primero en `docs/`. Si no existe o hay más de uno, pregunta al
  usuario.
- **Alcance por defecto de la revisión:** el Markdown de `docs/`, el `README.md` raíz y los README de paquete.

Cada archivo se clasifica en un tipo de documento (arquitectura, guía, README raíz o README de paquete) con las reglas
de reconocimiento de `references/document-types.md`. El tipo determina su contenido y los criterios que se le aplican.
Si un archivo no encaja en ningún tipo, pregunta al usuario.

## Selección de modo

| Situación                                                 | Modo                |
| --------------------------------------------------------- | ------------------- |
| Se pide crear o actualizar documentación                  | Redacción           |
| Un cambio de código obliga a actualizar la documentación  | Redacción           |
| Se pide revisar, auditar o validar documentación          | Revisión            |
| La petición no indica si se espera un cambio o un informe | Pregunta al usuario |

## Modo redacción

1. **Ubicación.** Con `references/document-types.md` y `references/arc42.md`, decide dónde va el contenido: el tipo de
   documento y, en la arquitectura, la sección arc42 que le corresponde. Busca si ya está documentado: en ese caso
   actualiza ese lugar o enlaza a él, sin repetirlo. Una decisión importante con alternativas va en un ADR de la sección
   9, y las demás secciones enlazan a él.
2. **Evidencia.** Lee el código, la configuración y los manifiestos de paquetes que respaldan cada afirmación. Lo que no
   puedas verificar, consúltalo antes de escribirlo.
3. **Redacción.** Aplica las reglas de `references/criteria.md`. Antes de escribir, enumera las ideas que vas a incluir
   y aplica a cada una la prueba de valor de `VAL`: documenta las responsabilidades, relaciones, reglas, motivos y
   límites, no el contenido de los archivos de configuración. Prefiere la versión más breve que sea completa. Crea una
   sección arc42 nueva solo si hay contenido real para ella, y añádela al índice. Actualiza los enlaces afectados.
4. **Formato.** Aplica el formateador configurado a los archivos modificados.
5. **Autorrevisión.** Ejecuta el modo revisión en modo cambios sobre los archivos modificados y corrige los hallazgos.
   Comunica al usuario los que no puedas resolver, con el formato de autorrevisión de `references/report.md`.

## Modo revisión

1. **Alcance.** Usa el alcance que indique el usuario: archivos, carpetas o el modo cambios, que revisa solo el Markdown
   modificado según `git diff HEAD` más los archivos nuevos no ignorados. Sin indicación, usa el alcance por defecto.
2. **Clasificación** de cada archivo del alcance según `references/document-types.md`.
3. **Lectura completa** de cada archivo del alcance, del índice arc42 y de las secciones a las que enlazan. Aplica
   después el método de detección de redundancias de `PREC`, que requiere buscar los términos clave en todo el alcance.
4. **Contraste con el código** de cada afirmación verificable, según la lista de `COH` en `references/criteria.md`.
5. **Formato.** Ejecuta el formateador configurado solo en modo comprobación y comprueba los enlaces y anclas internos.
6. **Informe** con la plantilla de `references/report.md`. Cada hallazgo debe sostenerse con el texto citado y, en
   `COH`, con la evidencia del código. Ante la duda entre hallazgo y falso positivo, aplica la lista de falsos positivos
   del criterio; si persiste, regístralo como observación de severidad baja indicando la duda.
7. **Correcciones.** Solo cuando el usuario apruebe identificadores concretos. Después, vuelve a revisar los archivos
   afectados.
