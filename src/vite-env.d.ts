/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly DB_URL: string
  readonly DB_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
