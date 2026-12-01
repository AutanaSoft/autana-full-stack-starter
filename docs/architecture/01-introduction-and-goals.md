# 1. Introducción y objetivos

## 1.1 Propósito

El repositorio es una plantilla: la base técnica de la que parten nuevos proyectos full stack. Proporciona una API, un
sitio público, un panel de control y los paquetes que comparten, con las funcionalidades mínimas para que funcionen
juntos y las convenciones para ampliarlos.

No contiene funcionalidades de negocio. Cada proyecto que parte de la plantilla define las suyas y adapta lo que la
plantilla trae como valor de partida ([iniciar un proyecto](../guides/general/new-project.md)).

## 1.2 Objetivos de calidad

| Prioridad | Objetivo                  | Escenario                                                                                                                                                |
| --------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1         | Contratos tipados         | Un cambio en el esquema de una petición o una respuesta hace fallar la compilación de cada aplicación que lo usa, antes de ejecutarla.                   |
| 2         | Seguridad por defecto     | Una ruta nueva de la API exige sesión, recibe las cabeceras de seguridad, la protección CSRF y el límite de peticiones sin que su módulo configure nada. |
| 3         | Convenciones comprobables | Los hooks de Git formatean los archivos del commit y rechazan los cambios que no cumplen el linting, los tipos, las pruebas o la convención de commits.  |
| 4         | Base mínima y sustituible | Un proyecto nuevo sustituye o elimina las funcionalidades de partida sin modificar la estructura de los bloques ni sus convenciones.                     |

## 1.3 Partes interesadas

| Parte interesada                 | Expectativa                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------------- |
| Equipos que inician un proyecto  | Una base que funciona desde el primer arranque y que pueden adaptar sin deshacer decisiones.    |
| Personas que mantienen el código | Convenciones explícitas, documentadas junto a sus motivos.                                      |
| Agentes de IA                    | Reglas de trabajo en `AGENTS.md` y una arquitectura documentada que puedan consultar y aplicar. |
