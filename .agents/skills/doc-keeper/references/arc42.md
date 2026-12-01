# Convención arc42

Fuente: [docs.arc42.org](https://docs.arc42.org/home/). Este documento contiene todo lo necesario para aplicarla; la
fuente solo se consulta para ampliar.

## Estructura

- La documentación de arquitectura ocupa un directorio con un archivo por sección, nombrado con el número de la sección
  en dos dígitos y su nombre: `04-solution-strategy.md`.
- Un índice (`README.md` o `index.md`) lista solo las secciones que existen, con su número, su nombre y un enlace al
  archivo. Indica que los huecos en la numeración son intencionados.
- Una sección existe solo si tiene contenido real. No hay secciones vacías, con texto de relleno («Por completar») ni
  con contenido genérico que valdría para cualquier sistema.
- El título del archivo es `# N. Nombre de la sección`. Las subsecciones se numeran con el número de la sección
  (`## 4.1`, `### 4.1.1`), de forma uniforme dentro del archivo y entre archivos.
- Cada contenido vive en una sola sección. Las demás enlazan a ella con un enlace relativo al archivo y al ancla
  (`[persistencia](08-crosscutting-concepts.md#85-persistencia)`).
- Una sección nueva se añade al índice en la misma modificación que la crea. Una sección eliminada se retira del índice
  y de todos los enlaces que apuntan a ella.

## Secciones

| N.º | Sección                          | Contiene                                                                                                                                                                                                                            | No contiene                                                                                                                |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | Introducción y objetivos         | Requisitos esenciales, objetivos de calidad principales (tres a cinco) y partes interesadas con sus expectativas.                                                                                                                   | Requisitos detallados ni descripciones de funcionalidades.                                                                 |
| 2   | Restricciones                    | Restricciones técnicas, organizativas y convenciones impuestas desde fuera de la arquitectura, que limitan las decisiones.                                                                                                          | Decisiones tomadas por el equipo: van en la 4 o la 9.                                                                      |
| 3   | Contexto y alcance               | Sistemas externos y usuarios con los que se comunica el sistema, sus interfaces y lo que queda fuera del sistema. Contexto de negocio y contexto técnico.                                                                           | Estructura interna del sistema: va en la 5.                                                                                |
| 4   | Estrategia de solución           | Resumen breve de las decisiones fundamentales: tecnologías, descomposición principal, enfoque para los objetivos de calidad y decisiones organizativas relevantes. Cada decisión con su motivo en una frase y un enlace al detalle. | Detalles de implementación, configuración, alternativas descartadas ni justificaciones extensas: van en la 5, la 8 o la 9. |
| 5   | Vista de bloques de construcción | Descomposición estática del sistema en bloques (cajas blancas y negras) por niveles: responsabilidad, interfaces y dependencias de cada bloque.                                                                                     | Comportamiento en ejecución (6), infraestructura (7) ni reglas comunes a varios bloques (8).                               |
| 6   | Vista de ejecución               | Escenarios concretos que muestran cómo colaboran los bloques en ejecución: flujos principales, arranque, errores relevantes.                                                                                                        | Descripción estática de los bloques.                                                                                       |
| 7   | Vista de despliegue              | Entornos, infraestructura técnica y asignación de los bloques a ella.                                                                                                                                                               | Procedimientos de despliegue paso a paso: van en una guía.                                                                 |
| 8   | Conceptos transversales          | Reglas, patrones y enfoques que se aplican a varios bloques: configuración, seguridad, persistencia, errores, pruebas, registro.                                                                                                    | Lo que afecta a un solo bloque: va en la 5.                                                                                |
| 9   | Decisiones de arquitectura       | Decisiones importantes, costosas, de gran alcance o arriesgadas, con su contexto, alternativas consideradas, motivo y consecuencias, en formato ADR.                                                                                | Decisiones menores o evidentes, que bastan con su fila en la 4 o con el contexto del bloque en la 5.                       |
| 10  | Requisitos de calidad            | Árbol de calidad y escenarios de calidad concretos y medibles.                                                                                                                                                                      | Objetivos genéricos sin escenario ni medida.                                                                               |
| 11  | Riesgos y deuda técnica          | Riesgos y deuda técnica conocidos, descritos como hechos actuales, con su impacto.                                                                                                                                                  | Planes o intenciones de futuro.                                                                                            |
| 12  | Glosario                         | Términos técnicos y de dominio con significado específico en el sistema.                                                                                                                                                            | Términos de uso general.                                                                                                   |

## Sección 9: decisiones de arquitectura (ADR)

La sección 9 es el único lugar de la documentación donde se registran las alternativas consideradas, el estado y la
fecha de una decisión.

Cada ADR es una subsección de `09-architecture-decisions.md` con esta estructura:

```markdown
## 9.N ADR-N: <decisión en forma nominal>

- Estado: Propuesta | Aceptada | Obsoleta | Sustituida por [ADR-M](#9m-adr-m-...)
- Fecha: AAAA-MM-DD

### Contexto

Problema, fuerzas y restricciones que motivan la decisión.

### Criterios

Criterios con los que se comparan las alternativas.

### Alternativas consideradas

Cada alternativa con lo que aporta y el motivo por el que se descarta.

### Decisión

La decisión, en presente: «Se usa X».

### Consecuencias

Efectos positivos, negativos y neutros.
```

- Se crea un ADR cuando la decisión es importante, costosa de revertir, afecta a varios bloques o es discutible. En los
  demás casos basta con su motivo en la sección 4 o en el bloque afectado.
- La sección 4 resume la decisión en una fila y enlaza al ADR. Ninguna otra sección repite el contexto, las alternativas
  ni las consecuencias.
- La fecha es la de la decisión. Si el usuario no la indica y no consta en la documentación, se le pregunta; no se
  deduce del historial de Git.
- Un ADR sustituido se conserva con el estado «Sustituida por» y un enlace al nuevo ADR.

## Ubicación de contenido nuevo

| Si el contenido explica...                                         | Va en                                             |
| ------------------------------------------------------------------ | ------------------------------------------------- |
| Un sistema externo, un usuario o lo que queda fuera del sistema    | 3                                                 |
| Qué tecnología o enfoque se usa y por qué, en una frase            | 4                                                 |
| Por qué se eligió una opción frente a otras, con sus consecuencias | 9, enlazado desde la 4                            |
| Qué hace un bloque, qué expone y de qué depende                    | 5                                                 |
| Cómo colaboran varios bloques en un caso concreto                  | 6                                                 |
| Dónde y cómo se ejecuta cada bloque                                | 7                                                 |
| Una regla que se aplica en varios bloques                          | 8                                                 |
| Una limitación o deuda conocida                                    | 11                                                |
| Cómo se realiza una tarea paso a paso                              | Una guía ([document-types.md](document-types.md)) |
