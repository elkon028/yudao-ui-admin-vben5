import fs from 'node:fs'
import process from 'node:process'

import { defineConfig } from '@vben/vite-config'

import AutoImport from 'unplugin-auto-import/vite'
// import ElementPlus from 'unplugin-element-plus/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { loadEnv } from 'vite'

export default defineConfig(async () => {
  const { VITE_BASE_API_URL } = loadEnv(String(process.env.NODE_ENV), process.cwd())

  return {
    application: {},
    vite: {
      plugins: [
        // ElementPlus({
        //   format: 'esm',
        // }),
        AutoImport({
          dts: 'src/types/auto-imports.d.ts',
          eslintrc: {
            enabled: false,
            filepath: './.eslintrc-auto-import.json',
            globalsPropValue: true,
          },
          imports: ['vue', 'vue-router', 'vue-i18n', '@vueuse/head', '@vueuse/core'],
          resolvers: [ElementPlusResolver()],
          vueTemplate: true,
        }),
        Components({
          dts: 'src/types/components.d.ts',
          extensions: ['vue', 'md'],
          include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
          resolvers: [ElementPlusResolver()],
        }),
      ],
      server: {
        https: {
          cert: fs.readFileSync('certs/fullchain.pem'),
          key: fs.readFileSync('certs/privkey.pem'),
        },
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: `${VITE_BASE_API_URL}/api`,
            ws: true,
          },
        },
      },
    },
  }
})
