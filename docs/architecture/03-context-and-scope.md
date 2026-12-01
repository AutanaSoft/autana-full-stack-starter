# 3. Contexto y alcance

Esta sección delimita el sistema frente a los sistemas externos con los que se comunica. Los bloques internos se
detallan en la [vista de bloques de construcción](05-building-block-view/README.md).

Solo se documenta el contexto técnico. El contexto de negocio (usuarios, procesos y sistemas del dominio) depende de
cada proyecto derivado.

## 3.1 Contexto técnico

| Sistema externo          | Relación con el sistema                                                                                  | Detalle                                                                                                                             |
| ------------------------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Navegador                | Carga `apps/web` y `apps/app`, y llama a `apps/api` por HTTP desde otro origen, con la cookie de sesión. | [Seguridad HTTP](08-crosscutting-concepts/03-http-security.md), [autenticación](08-crosscutting-concepts/06-authentication.md)      |
| PostgreSQL               | Base de datos de `apps/api`, el único bloque que se conecta a ella, en la dirección de `DATABASE_URL`.   | [Persistencia](08-crosscutting-concepts/05-persistence.md), [entorno de desarrollo](07-deployment-view.md#71-entorno-de-desarrollo) |
| CDN de jsDelivr          | Sirve el script de Scalar que cargan las páginas de referencia de la API.                                | [Documentación de la API](08-crosscutting-concepts/04-api-documentation.md)                                                         |
| Proxy inverso (opcional) | Se sitúa delante de `apps/api` según cada despliegue. La plantilla no lo configura.                      | [Detrás de un proxy inverso](08-crosscutting-concepts/03-http-security.md#831-detrás-de-un-proxy-inverso)                           |

## 3.2 Fuera del sistema

- Servicio de correo y proveedores de inicio de sesión social: no se integran, porque dependen de cada proyecto
  ([autenticación](08-crosscutting-concepts/06-authentication.md)).
- Alojamiento y despliegue en producción: dependen de cada proyecto ([vista de despliegue](07-deployment-view.md)).
