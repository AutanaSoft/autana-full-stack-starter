# Esquemas de la API

Cómo declarar los esquemas Zod de las peticiones y las respuestas de un endpoint de `apps/api`. Las reglas y sus motivos
están en [Validación y serialización](../../architecture/08-crosscutting-concepts/11-validation-and-serialization.md).

## Validar una petición

Declara un esquema en el decorador de cada parámetro que use el handler, incluidos los de valor escalar, como un
identificador. El tipo del parámetro se infiere del esquema:

```ts
// packages/schemas/src/notes/create-note.ts
export const createNoteSchema = z.object({ title: z.string().trim().min(1).max(200) })
export type CreateNote = z.infer<typeof createNoteSchema>

// packages/schemas/src/notes/list-notes-query.ts
export const listNotesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  archived: z.stringbool().optional(),
})
export type ListNotesQuery = z.infer<typeof listNotesQuerySchema>

// packages/schemas/src/common/id.ts: an identifier that several domains use
export const idSchema = z.uuid()

// apps/api/src/modules/notes/notes.controller.ts
@Post()
create(@Body({ schema: createNoteSchema }) body: CreateNote) { … }

@Get()
findAll(@Query({ schema: listNotesQuerySchema }) query: ListNotesQuery) { … }

@Get(':id')
findOne(@Param('id', { schema: idSchema }) id: string) { … }
```

## Declarar una respuesta

Declara el mismo esquema en `@SerializeOptions`, que lo aplica a la respuesta, y en el decorador de OpenAPI del estado
de la ruta, que lo documenta:

```ts
@Get(':id')
@SerializeOptions({ schema: noteResponseSchema })
@ApiOkResponse({ standardSchema: noteResponseSchema })
findOne(…) { … }

@Post()
@SerializeOptions({ schema: noteResponseSchema })
@ApiCreatedResponse({ standardSchema: noteResponseSchema })
create(…) { … }
```

Si la ruta devuelve un array, declara el esquema de un elemento y añade `isArray: true` solo en el decorador de OpenAPI:

```ts
@Get()
@SerializeOptions({ schema: noteResponseSchema })
@ApiOkResponse({ standardSchema: noteResponseSchema, isArray: true })
findAll(…) { … }
```

Si todas las rutas de un controlador devuelven la misma forma, `@SerializeOptions` puede ir en la clase. El decorador de
OpenAPI se mantiene en cada ruta, con su estado.

## Ubicar el esquema

Todo esquema de request o response, incluidos los escalares, va en `packages/schemas/src/<domain>/<file>.ts`, con su
tipo inferido, y se importa por su subruta (`@autana/schemas/<domain>/<file>`). Los esquemas que usan varios dominios,
como un identificador, van en `common/`.

Al crear un dominio, añade su entrada en `exports` de `packages/schemas/package.json`, como la de `health`:

```json
"./health/*": {
  "types": "./dist/health/*.d.ts",
  "default": "./dist/health/*.js"
}
```

Con `pnpm dev`, la API debe reiniciarse para recoger los cambios del paquete
([vista de bloques](../../architecture/05-building-block-view/01-packages-schemas.md)).

Un esquema de respuesta describe el JSON que se envía. Declara las fechas como texto ISO y conviértelas en el mapper:

```ts
// packages/schemas/src/notes/note-response.ts
export const noteResponseSchema = z.object({ id: z.uuid(), title: z.string(), createdAt: z.iso.datetime() })
export type NoteResponse = z.infer<typeof noteResponseSchema>

// apps/api/src/modules/notes/mappers/note.mapper.ts
export function toNoteResponse(note: Note): NoteResponse {
  return { id: note.id, title: note.title, createdAt: note.createdAt.toISOString() }
}
```

## Resolver problemas frecuentes

| Síntoma                                         | Causa                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Un campo no aparece en la respuesta             | El esquema de respuesta no lo declara.                                                                  |
| La ruta responde 500 `INTERNAL_ERROR`           | La respuesta no cumple su esquema. El log del servidor indica qué campo falla (`Serialization failed`). |
| Una ruta que devuelve un array responde 500     | `@SerializeOptions` declara un `z.array()`: debe declarar el esquema de un elemento.                    |
| La referencia de la API no muestra la respuesta | Falta `@ApiOkResponse` o `@ApiCreatedResponse` con `standardSchema`.                                    |
| Un booleano de la consulta vale `true` siempre  | Se usa `z.coerce.boolean()` en lugar de `z.stringbool()`.                                               |
| El handler recibe el cuerpo sin validar         | `@Body()` no declara `schema`.                                                                          |
