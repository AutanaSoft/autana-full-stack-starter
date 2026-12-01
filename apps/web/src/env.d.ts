// Types of the variables that Astro exposes on import.meta.env (https://docs.astro.build/en/guides/environment-variables/).
interface ImportMetaEnv {
  readonly PUBLIC_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
