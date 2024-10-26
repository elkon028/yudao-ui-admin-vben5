import { defineConfig } from 'vite'
import { VitePluginNode } from 'vite-plugin-node'

export default defineConfig({
  // see: https://cn.vitejs.dev/guide/
  server: {
    port: 3011,
  },
  plugins: [
    // see: https://github.com/axe-me/vite-plugin-node
    ...VitePluginNode({
      adapter: 'express',
      appPath: './src/server.ts',
      exportName: 'sfuApp',
      initAppOnBoot: false,
      tsCompiler: 'esbuild',
      swcOptions: {},
    }),
  ],
})
