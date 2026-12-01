# 8.10 Respuestas de error

Se aplica a las rutas de los controladores de `apps/api`. El contrato es `errorResponseSchema`, de
`@autana/schemas/common/error-response`, y lo producen el filtro global `ApiExceptionFilter` (`src/common/filters/`) y
el pipe de validación (`src/common/pipes/`).

```json
{
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "The request is not valid",
  "requestId": "3f2c8a1e-5b7d-4c9a-8e2f-1a6b9c0d4e7f",
  "details": [{ "path": "email", "message": "Invalid email address" }]
}
```

| Campo       | Contenido                                                                       |
| ----------- | ------------------------------------------------------------------------------- |
| `status`    | El código HTTP de la respuesta                                                  |
| `code`      | Identificador estable en `UPPER_SNAKE_CASE`                                     |
| `message`   | Texto para personas; genérico en los 5xx                                        |
| `requestId` | Identificador de la petición, igual a la cabecera `X-Request-Id`                |
| `details`   | Solo en `VALIDATION_FAILED`: un elemento `{ path, message }` por campo inválido |

- **Códigos.** Los clientes deciden por `code`, nunca por `message`. Un error sin código propio usa el de su estado
  (`errorCodes`: `NOT_FOUND`, `RATE_LIMITED`, `SERVICE_UNAVAILABLE`…) o, si el estado no tiene uno, `BAD_REQUEST` en los
  4xx. Un módulo fija el suyo en el cuerpo de la excepción: `new ConflictException({ code: 'EMAIL_TAKEN', message })`.
- **Validación.** Una petición que no cumple su esquema ([validación](11-validation-and-serialization.md)) se responde
  con 400 `VALIDATION_FAILED`. La ruta de cada campo une sus segmentos con puntos (`profile.age`).
- **Errores del servidor.** Un 5xx solo lleva la frase de su estado (`Internal Server Error`), y el error original se
  registra en el log con el `requestId`. Un error que no es `HttpException` es siempre 500.
- **Identificador de petición.** Un middleware registrado el primero en `app.setup.ts` asigna a cada petición un UUID
  nuevo y lo envía en la cabecera `X-Request-Id` de toda respuesta, también las correctas, los preflight y las de Better
  Auth. CORS expone la cabecera a los frontends. Nunca se toma de la petición: así es único y un cliente no puede
  escribir valores arbitrarios en los logs.
- **Better Auth.** Sus rutas no pasan por los filtros de NestJS ([autenticación](06-authentication.md)) y responden con
  su propio cuerpo, `{ message, code }`, que es el que interpreta su cliente. Su `code` sigue la misma convención.
- **OpenAPI.** El documento declara el esquema `ErrorResponse` y lo usa como respuesta `default` de cada operación.
