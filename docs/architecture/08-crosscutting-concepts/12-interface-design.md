# 8.12 Diseño de la interfaz

Se aplica a las aplicaciones frontend, que comparten el tema de `packages/ui/src/styles/globals.css`: los valores de
cada token, en claro y en oscuro, solo están en ese archivo. Los ejemplos de esta sección están en `apps/app`, salvo los
que se indican de `apps/web`.

## 8.12.1 Principios

- **Sobrio y limpio.** Superficies neutras, un solo color de acento y como máximo un bloque destacado por página.
- **El acento es para la acción.** `primary` marca lo interactivo y lo destacado (botones, enlaces, iconos de acceso, el
  bloque de bienvenida). El color de estado nunca usa el acento, para no confundir un indicador con un botón.
- **El estado no depende solo del color.** Cada estado lleva un texto y, cuando hay espacio, un icono.
- **Solo datos reales.** La interfaz no muestra cifras ni historiales de ejemplo.

## 8.12.2 Paleta

Los colores se usan por su función, siempre a través de los tokens del tema, nunca con la paleta de Tailwind:

| Función         | Tokens                           | Uso                                           |
| --------------- | -------------------------------- | --------------------------------------------- |
| Fondo           | `background`, `card`, `muted`    | Página, tarjetas, pies de tarjeta y chips     |
| Texto           | `foreground`, `muted-foreground` | Texto principal y secundario                  |
| Bordes y foco   | `border`, `ring`                 | Separadores y anillo de foco                  |
| Acento          | `primary`, `primary-foreground`  | Acción principal, enlaces e iconos destacados |
| Estado correcto | `success`                        | Servicio operativo, dependencia disponible    |
| Estado de aviso | `warning`                        | Servicio degradado                            |
| Estado de error | `destructive`                    | Servicio caído y errores de formulario        |

- `success` y `warning` siguen el patrón de `destructive`: más oscuros en claro y más luminosos en oscuro, para que el
  texto de color contraste con el fondo en los dos temas. Sobre un relleno sólido de estado, el contenido usa
  `background`.
- Un estado se expresa con el mismo token en todas sus formas: punto, franja, texto, y fondo suave (`/10`) o degradado
  (`/15` a `/5`) del bloque destacado.
- En oscuro, `primary` es demasiado oscuro para texto e iconos sobre fondo oscuro: el texto y los iconos de acento usan
  `primary-foreground` sobre `primary/30`.

## 8.12.3 Tipografía

Una sola familia, Inter Variable (`font-sans`), con esta escala:

| Elemento               | Clases                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------- |
| Etiqueta de contexto   | `text-xs font-medium tracking-widest uppercase`; `font-semibold` en un bloque destacado |
| Titular de página      | `text-3xl md:text-4xl font-semibold tracking-tight`; un grado menos en un estado vacío  |
| Título de sección      | `text-sm font-semibold`                                                                 |
| Título de tarjeta      | `CardTitle`                                                                             |
| Texto y descripciones  | `text-sm text-muted-foreground`                                                         |
| Código, rutas y atajos | `font-mono text-xs` (`kbd` para las teclas)                                             |

El título de la página lo muestra la cabecera del dashboard
([vista de bloques](../05-building-block-view/05-apps-app.md)) como único `h1`; el contenido no repite ese nivel.

Las páginas de `apps/web` no tienen esa cabecera: su `h1` es el titular de la página.

## 8.12.4 Disposición y superficies

- **Ancho y alineación.** El contenido de las páginas del dashboard ocupa un contenedor común de `DashboardTemplate`, de
  `max-w-6xl` y centrado en pantallas anchas, de modo que todas las páginas empiezan en el mismo borde izquierdo. Una
  página más estrecha, como un formulario, limita su propio ancho y queda alineada a la izquierda dentro del contenedor.
- **Separación.** `gap-8` entre las secciones de una página y `gap-4` dentro de una rejilla de tarjetas.
- **Tarjetas.** `Card` de `packages/ui`, con contorno sutil y sin sombra en reposo. Una tarjeta con varias partes se
  divide en cabecera, cuerpo y `CardFooter`: el cuerpo crece y el pie queda anclado abajo, alineado con el de las
  tarjetas de la misma fila.
- **Bloque destacado.** Un panel `rounded-2xl` con degradado diagonal del color de su función hacia `card`, contorno del
  mismo color y un resplandor difuminado en una esquina. Abre la página y resume su contenido (bienvenida, estado del
  sistema, hero de la landing de `apps/web`).
- **Radios.** Derivan de `--radius`: `rounded-xl` en tarjetas y contenedores de icono, `rounded-2xl` en bloques
  destacados y `rounded-full` en pastillas y puntos.

## 8.12.5 Patrones

| Patrón               | Implementación                                                        | Ejemplo                                                       |
| -------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| Estado vacío o error | `Empty` de `packages/ui`, con icono, etiqueta, titular y acciones     | `app/not-found-page.tsx`; 404 de `apps/web`                   |
| Chip                 | `Badge` variante `secondary`                                          | Tecnologías de la home                                        |
| Contenedor de icono  | Cuadrado `rounded-xl` con el fondo suave del color de su función      | Accesos rápidos, estado                                       |
| Estado en vivo       | Punto con anillo pulsante (`PulseDot`)                                | System Status                                                 |
| Tarjeta-enlace       | Toda la tarjeta es el enlace; flecha `→` interna y `↗` externa        | Accesos rápidos de la home; secciones en la 404 de `apps/web` |
| Carga                | `Skeleton` con la forma del contenido que sustituye                   | Home y System Status                                          |
| Error de un envío    | `Alert` destructivo encima de los campos, con icono                   | Formularios de `auth`                                         |
| Envío en curso       | Botón desactivado con `Spinner` y el verbo en gerundio                | Formularios de `auth`                                         |
| Contraseña           | `PasswordInput`: `InputGroup` con un botón para mostrarla u ocultarla | Formularios de `auth`                                         |

## 8.12.6 Movimiento y accesibilidad

- **Movimiento.** Breve y con función: sombra al pasar sobre una tarjeta interactiva, desplazamiento de la flecha de un
  enlace, giro del icono mientras se actualiza, pulso de lo que está en vivo y desplazamiento suave hasta las anclas de
  la landing de `apps/web` (`scroll-smooth`). Todo movimiento se desactiva con `motion-reduce`.
- **Foco.** Todo elemento interactivo muestra el anillo de foco del tema (`ring-ring/50`).
- **Contraste.** El texto de color usa los tokens de su función, ajustados para cada tema; el texto secundario usa
  `muted-foreground`, nunca un color de estado atenuado.
