# 12. Glosario

| Término                     | Definición                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plantilla (del repositorio) | Este repositorio como base de la que parten otros proyectos.                                                                                              |
| Plantilla (de interfaz)     | Nivel de Atomic Design: estructura de una página con huecos y sin datos, en `templates/` ([5.2.5](05-building-block-view/05-apps-app.md)).                |
| Proyecto derivado           | Proyecto que parte de la plantilla del repositorio y define su propio negocio.                                                                            |
| Valor de partida            | Funcionalidad o configuración que la plantilla incluye para funcionar y que cada proyecto derivado conserva, ajusta o sustituye.                          |
| Funcionalidad (feature)     | Carpeta de `features/` que agrupa todo lo de una capacidad de un frontend ([5.2.3](05-building-block-view/03-frontend-conventions.md)).                   |
| Módulo de partida           | Módulo de `apps/api` incluido en la plantilla: `auth` y `health`.                                                                                         |
| Organismo                   | Nivel de Atomic Design: sección de interfaz que recibe los datos por props y no consulta la API.                                                          |
| Isla                        | Componente de React que Astro hidrata en el navegador dentro de una página estática (directiva `client:*`).                                               |
| Namespace de configuración  | Grupo de variables de entorno de `apps/api`, validado con su esquema y registrado con `registerAs` ([8.1](08-crosscutting-concepts/01-configuration.md)). |
| Ruta base                   | Prefijo bajo el que se sirve toda la API, `API_BASE_PATH` ([8.7](08-crosscutting-concepts/07-api-base-path.md)).                                          |
| Bloque destacado            | Panel que abre una página y resume su contenido ([8.12.4](08-crosscutting-concepts/12-interface-design.md#8124-disposición-y-superficies)).               |
