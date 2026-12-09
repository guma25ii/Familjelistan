/// <reference types="vite/client" />

// Talar om för TypeScript vilka miljövariabler som finns,
// så att vi får autokomplettering och typkontroll.
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
