import type { RouteRecordRaw } from 'vue-router'

import { BasicLayout } from '#/layouts'

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      badgeType: 'dot',
      icon: 'ic:baseline-view-in-ar',
      order: 9999,
      title: 'ElementPlus',
    },
    name: 'ElementPlus',
    path: '/examples',
    children: [
      {
        meta: {
          icon: 'ph:dot-duotone',
          title: '组件',
        },
        name: 'ElementPlusComponents',
        path: '/examples/components',
        component: () => import('#/views/examples/index.vue'),
      },
      {
        meta: {
          icon: 'lucide:square-dot',
          title: '颜色',
        },
        name: 'ElementPlusColor',
        path: '/examples/color',
        component: () => import('#/views/examples/color.vue'),
      },
      {
        meta: {
          icon: 'lucide:circle-dot',
          title: 'VexTable',
        },
        name: 'ElementPlusVexTable',
        path: '/examples/vxe-table',
        component: () => import('#/views/examples/vxe-table/basic.vue'),
      },
    ],
  },
]

export default routes
