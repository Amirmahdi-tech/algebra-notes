import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { compile } from './tools/course.ts'
export default defineConfig(({ mode }) => {
  const target = mode === 'offline' ? 'offline' : 'pages'
  return {
    base: './',
    publicDir: false,
    plugins: [
      react(),
      {
        name: 'course',
        resolveId(id) {
          if (id === 'virtual:course') return '\0course'
        },
        load(id) {
          if (id === '\0course')
            return 'export default ' + JSON.stringify(compile(resolve(import.meta.dirname, '..'), target))
        },
      },
    ],
    build: {
      outDir: '../dist/' + target,
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 4000,
    },
  }
})
