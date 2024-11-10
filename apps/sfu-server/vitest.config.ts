import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'
import * as path from 'node:path'

export default defineConfig({
  test: {
    globals: true,
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@test': './test',
    },
    root: './',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@test': './test',
    },
  },
  plugins: [swc.vite() as any],
})
