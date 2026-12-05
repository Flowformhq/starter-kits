/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FLOWFORM_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
