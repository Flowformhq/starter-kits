import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Library build for the npm package (the app itself uses vite.config.ts).
export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: ['vue'] },
  },
})
