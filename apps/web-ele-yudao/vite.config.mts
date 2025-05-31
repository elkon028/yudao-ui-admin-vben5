import process from 'node:process'

import { defineConfig } from '@vben/vite-config'

import AutoImport from 'unplugin-auto-import/vite'
import ElementPlus from 'unplugin-element-plus/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { loadEnv } from 'vite'

export default defineConfig(async (configEnv) => {
  const { mode } = configEnv!
  const root = process.cwd()
  const env = loadEnv(mode, root)
  console.log(env)
  return {
    application: {},
    vite: {
      plugins: [
        ElementPlus({
          format: 'esm',
        }),
        AutoImport({
          dts: 'src/types/auto-imports.d.ts',
          eslintrc: {
            enabled: false,
            filepath: './.eslintrc-auto-import.json',
            globalsPropValue: true,
          },
          dirs: ['src/hooks'],
          imports: ['vue', 'vue-router', 'vue-i18n', '@vueuse/head', '@vueuse/core'],
          resolvers: [ElementPlusResolver()],
          vueTemplate: true,
        }),
        Components({
          dts: 'src/types/components.d.ts',
          extensions: ['vue', 'md'],
          include: [/\.vue$/, /\.vue\?vue/, /[^/]+\.md$/],
          resolvers: [ElementPlusResolver()],
        }),
      ],
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: `${env.VITE_BASE_URL}/admin-api`,
            ws: true,
          },
        },
      },
    },
  }
})
