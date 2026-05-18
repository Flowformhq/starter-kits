/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FLOWFORM_URL?: string;
  readonly VITE_FLOWFORM_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
