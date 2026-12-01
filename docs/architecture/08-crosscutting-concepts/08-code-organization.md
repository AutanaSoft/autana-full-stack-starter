# 8.8 Organización del código

Se aplica a todas las aplicaciones y paquetes.

- **Importaciones directas.** No se usan archivos `index.ts` que reexporten otros archivos: cada importación apunta al
  archivo que la define, para evitar dependencias circulares.
- **Carpetas con contenido.** Las carpetas de la
  [estructura de cada bloque](../05-building-block-view/README.md#52-nivel-2) se crean cuando tienen contenido, no por
  anticipado.
- **Construcción donde se usa.** Lo que se construye con la API de una librería se hace en el archivo que la usa. Los
  namespaces de configuración solo declaran datos: por ejemplo, `setup-openapi.ts` construye el documento OpenAPI con
  `DocumentBuilder` a partir de los datos del namespace `openapi`.
