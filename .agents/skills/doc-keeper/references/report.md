# Informe de revisión

## Destino

El informe se presenta en la conversación. Si el usuario lo pide, se guarda además como archivo Markdown en la ruta que
indique; si no indica ruta, se le pregunta.

## Severidad

| Nivel | Significado                                               | Criterios típicos                                                       |
| ----- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| Alta  | La documentación afirma algo falso o desorienta al lector | `COH`; `FIRM` que presenta como existente o previsto algo que no existe |
| Media | Incumple la convención o las reglas de redacción          | `ARC`, `SEP`, `CONV`, `HIST`, `FIRM`                                    |
| Baja  | Afecta a la calidad, pero no a la exactitud               | `PREC`, `VAL`, `TONO`, `FMT`                                            |

La severidad de un hallazgo concreto puede diferir de la típica de su criterio si su efecto en el lector lo justifica;
en ese caso, el problema lo explica.

## Plantilla

Un mismo fragmento de texto con varios problemas se registra como un solo hallazgo, en el criterio de mayor prioridad
según este orden: `COH`, `FIRM`, `CONV`, `HIST`, `ARC`, `SEP`, `PREC`, `VAL`, `TONO`, `FMT`. El problema menciona los
demás criterios afectados, y la corrección los resuelve todos.

Los identificadores se numeran por criterio (`HIST-1`, `HIST-2`) dentro de cada informe. Solo hay apartado para los
criterios con hallazgos; los demás figuran en la tabla resumen con «Sin hallazgos».

```markdown
# Revisión de la documentación

- Fecha: AAAA-MM-DD
- Commit revisado: `<hash corto>` (y «con cambios sin confirmar» si los hay)
- Alcance: <archivos o carpetas, o «cambios»>
- Formateador: <comando ejecutado y resultado, o «no configurado»>

## Resumen

| Criterio                        | Hallazgos | Valoración    |
| ------------------------------- | --------- | ------------- |
| `ARC` Convención arc42          | 2         | <una línea>   |
| `CONV` Registro de conversación | 0         | Sin hallazgos |
| ...                             |           |               |

## <Prefijo>: <criterio>

- **<ID>** (<severidad>) `<archivo>:<línea>`
  - Texto: «<cita literal>»
  - Problema: <qué regla incumple y por qué>
  - Corrección: <texto propuesto o acción concreta>
  - Evidencia: `<archivo>:<línea>` del código (solo en `COH`)

## Prioridades

1. <ID o grupo de ID>: <motivo del orden>
```

### Redundancia

Los hallazgos `PREC` de redundancia se presentan en una tabla, después de los hallazgos individuales del criterio:

```markdown
| ID     | Idea repetida                   | Dónde aparece               | Dónde debe vivir                  |
| ------ | ------------------------------- | --------------------------- | --------------------------------- |
| PREC-3 | La ruta base de la API es `/v1` | `07:19`, `08:115`, `08:205` | `08:205` (8.7); las demás enlazan |
```

### Ejemplo de hallazgo

```markdown
- **FIRM-1** (Media) `docs/architecture/08-crosscutting-concepts.md:66`
  - Texto: «Integrados en NestJS, en lugar del paquete `helmet`.»
  - Problema: menciona una alternativa descartada fuera de la sección 9.
  - Corrección: «Integrados en NestJS, sin dependencias adicionales.»
```

## Salida de la autorrevisión

En el modo redacción, la autorrevisión no produce el informe completo. Al terminar se comunica:

- Los archivos creados o modificados.
- Los hallazgos que no se han podido resolver, con el formato de hallazgo de la plantilla y el motivo por el que siguen
  abiertos.
- Si no queda ninguno, una línea que lo indica.
