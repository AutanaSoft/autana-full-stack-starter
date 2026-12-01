# 5.2.4 `apps/web`

Además de las [convenciones comunes](03-frontend-conventions.md):

```text
apps/web/
├── .env.example                     # PUBLIC_API_URL: dirección de apps/api, incluida su ruta base
├── astro.config.mjs                 # Integración de React y plugin de Tailwind CSS
├── public/                          # Archivos servidos tal cual (favicon)
├── dist/                            # Salida del build (generada, no versionada)
└── src/
    ├── layouts/
    │   └── main.astro               # Documento HTML, script de tema, cabecera y pie comunes
    ├── components/                  # site-header y site-footer, que monta el layout
    ├── features/
    │   └── landing/components/      # Secciones de la página de inicio
    ├── pages/                       # Una página por archivo: la URL sale de la ruta del archivo
    │   ├── index.astro              # Página de inicio: compone las secciones de landing
    │   └── 404.astro                # Página de error para las URL inexistentes
    └── lib/
        ├── api-client.ts            # Cliente HTTP de la API
        └── api-error.ts             # ApiError: error de la API con el cuerpo común
```

- Cada archivo de `pages/` se genera como HTML estático al compilar. `404.astro` genera `404.html`, que los servidores
  estáticos devuelven con estado HTTP 404 para las URL que no existen.
- Las páginas y los layouts son componentes Astro y no envían JavaScript al navegador. Un componente de React solo se
  hidrata cuando la página lo usa con una directiva `client:*` (isla).
- El layout aplica antes del primer render el tema guardado en `localStorage` o, si no hay ninguno, el del sistema.
- No tiene autenticación: todas sus páginas son públicas.
- Los organismos de `features/` son componentes Astro, de modo que la página de inicio no envía JavaScript. Usan los
  componentes de `packages/ui`, que Astro renderiza como HTML al compilar.
- **Páginas de partida.** La página de inicio presenta la propia plantilla y la 404 sigue el patrón de estado vacío
  ([patrones](../08-crosscutting-concepts/12-interface-design.md#8125-patrones)). Son
  [valores de partida](../12-glossary.md) que cada proyecto derivado sustituye.
- Ninguna página consume la API de partida. `lib/api-client.ts` (configurado con `PUBLIC_API_URL`) permite hacerlo de
  dos formas:
  - Al compilar, desde el frontmatter de una página: el dato queda fijo en el HTML hasta el siguiente build, y la API
    debe estar disponible durante el build.
  - En el navegador, desde una isla: el dato se obtiene en cada visita, y la API debe permitir el origen del sitio
    mediante CORS.
