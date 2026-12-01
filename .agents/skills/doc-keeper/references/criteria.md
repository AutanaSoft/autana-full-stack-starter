# Criterios de redacción y coherencia

Cada criterio tiene un prefijo para los identificadores de los hallazgos y cuatro partes: la regla de redacción, un
ejemplo, las señales de detección y los falsos positivos conocidos.

Las señales orientan la revisión, pero no bastan para registrar un hallazgo: cada caso se juzga en su contexto. Al
redactar, se aplican las reglas; las señales sirven para la autorrevisión.

| Prefijo | Criterio                            | Se aplica a  |
| ------- | ----------------------------------- | ------------ |
| `ARC`   | Convención arc42                    | Arquitectura |
| `SEP`   | Separación entre tipos de documento | Todos        |
| `CONV`  | Registro de conversación            | Todos        |
| `HIST`  | Histórico                           | Todos        |
| `FIRM`  | Decisiones en firme                 | Todos        |
| `PREC`  | Precisión                           | Todos        |
| `VAL`   | Valor                               | Todos        |
| `TONO`  | Tono técnico profesional            | Todos        |
| `COH`   | Coherencia con el código            | Todos        |
| `FMT`   | Formato y enlaces                   | Todos        |

## ARC: convención arc42

**Regla.** La documentación de arquitectura cumple la estructura, el contenido por sección y el formato ADR de
[arc42.md](arc42.md).

**Señales.** Archivo sin numeración arc42; índice que omite un archivo o enlaza a uno inexistente; sección vacía, de
relleno o con contenido genérico; contenido que pertenece a otra sección según la tabla de secciones; subsecciones
numeradas en unos archivos y no en otros; sección 4 con justificaciones extensas o detalles de implementación; ADR sin
alguno de sus apartados.

**Falsos positivos.** Los huecos en la numeración, si el índice los declara intencionados. Una frase de contexto al
inicio de una sección que delimita su alcance y enlaza a otra.

## SEP: separación entre tipos de documento

**Regla.** Cada tipo de documento contiene solo lo que le corresponde según [document-types.md](document-types.md): la
arquitectura explica qué es el sistema y por qué; una guía, cómo se realiza una tarea; un README presenta el proyecto o
el paquete y enlaza al resto. Cada uno enlaza a los demás en lugar de incorporar su contenido.

**Ejemplo.**

- ❌ En la arquitectura: «Para crear un usuario administrador, ejecuta `pnpm auth:seed` y después inicia sesión en
  `/admin`.»
- ✅ En la arquitectura: «Los usuarios administradores se crean con un script de inicialización
  ([guía de autenticación](../guides/authentication.md)).»
- ❌ En el README raíz: «La API usa Zod en lugar de DTO con decoradores porque así los clientes comparten los esquemas y
  los cambios se detectan al compilar.»
- ✅ En el README raíz: «**Validación** con Zod, compartida entre la API y los clientes
  ([arquitectura](docs/architecture/README.md)).»

**Señales.** En la arquitectura: pasos numerados, imperativos dirigidos al lector («ejecuta», «abre», «añade»), bloques
de comandos para copiar, texto de presentación del proyecto. En una guía: párrafos que justifican el diseño o comparan
opciones. En un README: motivos de las decisiones, responsabilidades y dependencias de los bloques, catálogos completos
de comandos, un inicio rápido con variantes o resolución de problemas. En un README de paquete: la descripción del
bloque que ya contiene la sección 5.

**Falsos positivos.** Nombrar un comando, un script o un archivo dentro de una descripción («`pnpm dev` arranca todas
las aplicaciones»). En una guía, una frase de contexto con enlace a la arquitectura. En una guía, los pasos, comandos e
imperativos son su contenido propio. En un README, una lista breve de lo que incluye el proyecto y los comandos del
inicio rápido.

## CONV: registro de conversación

**Regla.** La documentación describe el estado del sistema, no el proceso por el que se escribió ni las conversaciones
que lo motivaron.

**Ejemplo.**

- ❌ «Como se comentó, tras revisar las opciones se decidió finalmente generar las tablas con el CLI y adaptarlas.»
- ✅ «Las tablas de autenticación siguen el esquema que define Better Auth, con los nombres de columna en `snake_case`.»

**Señales.** «Como se comentó», «como se pidió», «según lo acordado», «tras revisar», «tras analizar», «finalmente», «al
final se optó», «se generaron con… y se adaptaron», «a petición de», referencias a una revisión, propuesta, reunión o
conversación, preguntas y respuestas.

**Falsos positivos.** Un procedimiento en una guía que describe pasos («se genera con el CLI y se revisa»): describe
cómo se hace, no cómo se escribió el documento.

## HIST: histórico

**Regla.** La documentación describe el sistema tal como es. Los cambios en el tiempo pertenecen al control de
versiones; el estado y la fecha de una decisión, a su ADR en la sección 9.

**Ejemplo.**

- ❌ «Desde Drizzle 1.0 la opción `casing` se declara en la tabla; antes se declaraba en el cliente.»
- ✅ «La opción `casing` se declara en cada tabla.»

**Señales.** «Antes», «anteriormente», «inicialmente», «se migró de», «se sustituyó», «ya no», «a partir de ahora»,
«desde la versión X», «en la versión anterior», «nuevo» o «ahora» como contraste con un estado previo, fechas de
cambios, historia de una dependencia.

**Falsos positivos.** El estado, la fecha y la relación «Sustituida por» de un ADR en la sección 9. Una versión mínima
exigida («Node.js 22 o superior») es una restricción actual, no historia. «Ahora» con sentido de momento de ejecución
(«la petición se rechaza ahora mismo»).

**Corrección.** Eliminar la referencia temporal y dejar el estado actual. Si la evolución es relevante para entender una
decisión importante, llevarla a un ADR y enlazarlo.

## FIRM: decisiones en firme

**Regla.** Cada decisión se expresa en presente y como un hecho. Las alternativas descartadas solo aparecen en un ADR de
la sección 9. Lo que no está implementado no se documenta como plan.

**Ejemplo.**

- ❌ «Se usa Zod en lugar de class-validator, que se descartó por su dependencia de los decoradores.»
- ✅ «Zod valida las peticiones y las respuestas con los mismos esquemas en el servidor y en los clientes.»
- ❌ «La redirección según la sesión se aplicará en los layouts.»
- ✅ «La redirección según la sesión corresponde a `auth/layout.tsx` y `dash/layout.tsx`.» (si existe) o eliminar la
  frase (si no existe).
- ❌ «Todavía no hay pruebas de integración; se decidirán más adelante.»
- ✅ «La plantilla no incluye pruebas de integración contra la base de datos.»

**Señales.**

- Alternativas descartadas fuera de la sección 9: «en lugar de», «en vez de», «se descarta», «se descartó», «frente a»,
  «a diferencia de usar», «se prefirió X a Y», «no se usa Y porque».
- Futuro o condicional: «se usará», «se aplicará», «se añadirá», «podría», «debería», «se puede considerar».
- Provisionalidad: «pendiente», «todavía no», «aún no», «por ahora», «de momento», «temporalmente», «se decidirá», «en
  una próxima versión», «TODO».

**Falsos positivos.**

- Todo el contenido de un ADR en la sección 9.
- Una restricción técnica que motiva la decisión: «`astro check` comprueba los tipos porque `tsc` no analiza los
  componentes `.astro`» es un motivo, no una alternativa descartada.
- Un motivo que acepta una limitación: «Es una garantía más débil, aceptada porque…».
- Un límite del alcance expresado en presente: «La plantilla no configura un proxy inverso; depende de cada despliegue».
- El condicional que describe un comportamiento del sistema: «Si la sesión expira, la petición devuelve 401».
- Una guía que indica una opción al lector: «Si necesitas X, añade Y».

**Corrección.** Una alternativa descartada se lleva a un ADR de la sección 9 y se enlaza, si la decisión es importante;
si no, se elimina. Una frase en futuro o provisional se reescribe como hecho actual o se elimina si describe algo que no
existe.

## PREC: precisión

**Regla.** Cada idea se expresa una vez, en su lugar y con las palabras justas. Las demás apariciones enlazan a ella.

**Ejemplo.**

- ❌ Una tabla que lista los namespaces de configuración, seguida de un párrafo que enumera los mismos namespaces.
- ✅ La tabla sola, con una frase que indica la regla común.

**Señales.** La misma regla o dato en varias secciones o archivos; prosa que repite una tabla o un diagrama;
explicaciones de conceptos generales que el lector del documento ya conoce (qué es un ORM, qué es CORS); frases
introductorias que anuncian lo que sigue; detalles de implementación que no cambian ninguna decisión ni el uso del
sistema (nombres de variables internas, orden de líneas).

**Falsos positivos.** Un enlace con una frase de contexto («La API valida la configuración al arrancar
([configuración](08-crosscutting-concepts.md#81-configuración))») no es redundancia. La fila de la sección 4 que resume
un ADR.

**Método de detección.** La redundancia entre archivos no aparece en una lectura secuencial; se busca de forma
sistemática:

1. Inventaria las ideas de cada archivo del alcance: cada decisión, regla, valor, restricción y responsabilidad, con sus
   términos clave (nombres de bloques, librerías, opciones, variables, rutas, valores como `/v1` o una versión).
2. Busca cada término clave en todos los archivos del alcance (por ejemplo, con `grep -rn`).
3. Compara cada aparición: si dos lugares explican la misma idea, aunque con otras palabras, es una redundancia. Si uno
   solo la nombra y enlaza, no lo es.
4. Revisa en especial estos cruces: cada fila de la sección 4 frente a su detalle en la 5 y la 8; los comentarios de los
   árboles de directorios de la 5 frente a su prosa; las reglas de la 8 frente a las vistas 5 y 7; el `README.md` frente
   a la arquitectura y las guías.

**Registro de una redundancia.** Se registra la idea repetida, todas sus ubicaciones (`archivo:línea`) y la ubicación
donde debe vivir según [arc42.md](arc42.md). Las demás ubicaciones se sustituyen por un enlace o se eliminan.

## VAL: valor

**Regla.** Se documenta lo que un lector necesita para entender, usar o modificar el sistema y que no obtiene
directamente del código o la configuración: responsabilidades, relaciones, reglas, motivos y límites.

**Ejemplo.**

- ❌ «El archivo `package.json` contiene los scripts del proyecto y sus dependencias.»
- ✅ «`pnpm dev` arranca las tres aplicaciones en paralelo con Turborepo.» (en la guía de comandos, si el lector
  necesita saberlo)

**Prueba de valor.** Antes de escribir una frase, o al revisarla, pregúntate qué perdería el lector sin ella. Si la
respuesta es «nada que no encuentre en el archivo de configuración o en el código en un minuto», sobra. Una opción de
configuración merece documentarse solo si condiciona cómo se trabaja con el sistema (dónde va el código nuevo, qué falla
si se cambia, qué hay que hacer a la vez en otro sitio).

**Señales.** Afirmaciones obvias o tautológicas; opciones de configuración enumeradas una a una cuando su efecto es
local al archivo (opciones del compilador, globales de las pruebas, flags de una herramienta); listas que copian la
configuración sin explicar su efecto (todas las dependencias con su versión, todas las opciones de un archivo);
descripciones genéricas de una tecnología que no dicen cómo la usa el sistema; secciones que nadie consultaría para
tomar una decisión o realizar una tarea.

**Falsos positivos.** Un dato copiado de la configuración que el lector necesita y que tiene consecuencias (una versión
mínima que condiciona el entorno, un puerto por defecto en la vista de despliegue). La omisión de un elemento en una
presentación resumida, como la de un `README.md`, no es `COH`; si el elemento es importante para el lector, se registra
como `VAL`.

## TONO: tono técnico profesional

**Regla.** Redacción técnica, impersonal, neutra y concisa, en presente. Ortografía y acentuación correctas.

**Ejemplo.**

- ❌ «Usamos una solución súper elegante y muy potente para validar todo fácilmente.»
- ✅ «Los esquemas de Zod validan las peticiones y las respuestas.»

**Señales.** Primera persona («usamos», «hemos decidido», «nuestro»); coloquialismos; valoraciones y adjetivos
promocionales («potente», «elegante», «moderno», «increíble», «fácilmente», «simplemente»); exclamaciones; emojis;
faltas de ortografía o de acentuación; mezcla de idiomas fuera de los términos técnicos y los identificadores.

**Falsos positivos.** El imperativo y la segunda persona dirigidos al lector en una guía o en el inicio rápido de un
README («ejecuta», «añade», «necesitas»). Los términos técnicos sin traducción consolidada y los identificadores de
código.

## COH: coherencia con el código

**Regla.** Toda afirmación verificable coincide con el estado actual del repositorio.

**Qué se verifica y dónde.**

| Afirmación                                                 | Dónde se comprueba                                                                 |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Rutas de archivos y carpetas, estructuras de directorios   | El árbol del repositorio                                                           |
| Módulos, clases, funciones, componentes                    | El código fuente                                                                   |
| Paquetes del monorrepo y sus dependencias internas         | Los manifiestos de paquetes y la configuración de workspaces                       |
| Dependencias externas y sus versiones                      | Los manifiestos de paquetes; el archivo de bloqueo si se afirma una versión exacta |
| Scripts y comandos                                         | Los scripts de los manifiestos y la configuración del orquestador de tareas        |
| Variables de entorno y sus valores por defecto             | La validación de la configuración y los archivos `.env.example`                    |
| Endpoints, prefijos, versiones de la API, cabeceras        | Los controladores, el arranque de la aplicación y su configuración                 |
| Puertos, servicios y contenedores                          | La configuración de las aplicaciones y los archivos de Compose                     |
| Comportamientos descritos (validación, errores, seguridad) | El código que los implementa y, si existen, sus pruebas                            |

**Señales.** Un elemento nombrado que no existe; un valor o una versión distintos; un comportamiento que el código no
implementa; un bloque, módulo o comando existente y relevante que la documentación omite donde debería figurar.

**Falsos positivos.** Valores por defecto que cada despliegue puede cambiar, si el texto lo indica. Ejemplos
ilustrativos marcados como tales.

## FMT: formato y enlaces

**Regla.** Los archivos cumplen el formateador configurado y todos los enlaces internos resuelven.

**Formateador.** Se detecta por su configuración en el repositorio (por ejemplo, `.prettierrc` o la clave `prettier` del
manifiesto, y su ejecutable instalado). Se respetan sus exclusiones (por ejemplo, `.prettierignore`). En el modo
redacción se aplica a los archivos modificados; en el modo revisión solo se ejecuta en modo comprobación (por ejemplo,
`prettier --check`). Si no hay formateador configurado, se indica y se omite. Si está configurado pero no se puede
ejecutar (dependencias sin instalar, plugins ausentes), se informa del error y se omite: no se crean configuraciones,
enlaces ni instalaciones temporales para sortearlo.

**Señales.** Fallos del formateador; tablas que no se renderizan (columnas desiguales, barras verticales sin escapar
dentro de una celda); enlaces relativos a archivos inexistentes; anclas que no corresponden a ningún encabezado (el
ancla se forma con el texto del encabezado en minúsculas, sin puntuación y con guiones en lugar de espacios).

**Falsos positivos.** Enlaces externos: no se comprueban.
