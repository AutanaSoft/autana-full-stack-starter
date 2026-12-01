# Tipos de documento

Cada archivo de documentación pertenece a un tipo. El tipo determina qué contiene, qué no contiene y qué criterios de
[criteria.md](criteria.md) se le aplican. Cada contenido vive en el tipo que le corresponde, y los demás enlazan a él.

## Reconocimiento

Se aplican estas reglas en orden; la primera que se cumple determina el tipo:

1. **Arquitectura.** Los archivos del directorio arc42 (archivos `NN-nombre.md` numerados como las secciones de arc42),
   incluido su índice (`README.md` o `index.md`). El índice de arc42 es arquitectura, no un README general.
2. **README raíz.** El `README.md` de la raíz del repositorio.
3. **README de paquete.** Cualquier otro `README.md`: el de una aplicación, un paquete o un módulo.
4. **Guía.** Cualquier otro Markdown de la documentación que describe cómo se realiza una tarea.
5. **Sin tipo.** Un archivo que no encaja en ninguno de los anteriores. Se pregunta al usuario cómo tratarlo; no se le
   aplica un tipo por aproximación.

## Contenido de cada tipo

| Tipo              | Propósito                                   | Contiene                                                                                                                             | No contiene                                                                                              |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Arquitectura      | Explicar qué es el sistema y por qué es así | Lo que define [arc42.md](arc42.md) para cada sección                                                                                 | Procedimientos, instrucciones dirigidas al lector ni contenido de presentación del proyecto              |
| Guía              | Explicar cómo se realiza una tarea concreta | Requisitos previos, pasos, comandos y cómo verificar el resultado, con un enlace a la sección de arquitectura que motiva la tarea    | Justificaciones de diseño, comparación de opciones ni descripción del sistema                            |
| README raíz       | Presentar el proyecto y ponerlo en marcha   | Qué es el proyecto, qué incluye en resumen, requisitos, un inicio rápido mínimo que funciona y enlaces a la arquitectura y las guías | Motivos de las decisiones, detalle de la arquitectura ni catálogos completos de comandos: enlaza a ellos |
| README de paquete | Orientar a quien trabaja con ese paquete    | Su propósito, cómo se usa o se ejecuta y un enlace a su bloque en la vista de bloques de construcción (sección 5)                    | Lo que ya documenta la arquitectura sobre el bloque                                                      |

## Fronteras

- **Arquitectura y guías.** La arquitectura no contiene pasos numerados de procedimiento, secuencias de comandos para
  ejecutar ni instrucciones dirigidas al lector («ejecuta», «abre»). Puede nombrar un comando o un archivo como parte de
  una descripción. Una guía no justifica decisiones de diseño: enlaza a la sección de arquitectura que lo hace, con una
  frase de contexto como máximo.
- **README y arquitectura.** El README resume lo que incluye el proyecto en una lista o tabla breve, sin
  responsabilidades, dependencias ni motivos, y enlaza a la arquitectura para el detalle. La arquitectura no repite la
  presentación del README.
- **README y guías.** El inicio rápido del README contiene solo los pasos imprescindibles para ejecutar el proyecto por
  primera vez. Las variantes, los comandos adicionales y la resolución de problemas van en las guías, enlazadas desde el
  README.

## Ejemplos

- Arquitectura: «Las migraciones se generan desde el esquema de Drizzle y se aplican al desplegar
  ([guía de migraciones](../guides/migrations.md)).»
- Guía: «1. Modifica el esquema. 2. Ejecuta `pnpm db:generate`. 3. Revisa la migración generada.»
- README raíz: «**Base de datos** PostgreSQL con Drizzle ORM ([arquitectura](docs/architecture/README.md)).»
- Incorrecto en una arquitectura: «Para añadir una tabla, crea el archivo en `schema/`, ejecuta `pnpm db:generate` y
  después `pnpm db:migrate`.»
- Incorrecto en un README: «Se usa Drizzle porque genera las migraciones desde el esquema y su integración con NestJS
  permite inyectar el cliente en los servicios.»
