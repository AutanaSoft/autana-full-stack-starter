// Types of the variables that Vite exposes on import.meta.env (https://vite.dev/guide/env-and-mode#intellisense-for-typescript).
interface ImportMetaEnv {
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
