import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

import * as path from 'node:path'

export default defineConfig({
  test: {
    include: ['**/*.e2e-spec.ts'],
    globals: true,
    root: './',
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@test': './test',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@test': './test',
    },
  },
  plugins: [swc.vite() as any],
})
