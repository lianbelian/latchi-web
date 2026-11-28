import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Use esbuild instead of rollup for JavaScript bundling
        inlineDynamicImports: true,
      }
    },
    esbuild: {
      jsx: 'react-jsx',
      jsxImportSource: 'react',
    }
  }
}