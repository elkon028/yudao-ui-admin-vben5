import type { RouteRecordRaw } from 'vue-router'

import { BasicLayout } from '#/layouts'

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      order: -1,
      title: '首页',
      icon: 'carbon:home',
      hideInBreadcrumb: true,
      hideChildrenInMenu: true,
    },
    name: 'Home',
    path: '/home',
    redirect: '/dashboard',
    children: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        component: () => import('#/views/dashboard/index.vue'),
        meta: {
          affixTab: true,
          icon: 'carbon:home',
          title: '首页',
          keepAlive: true,
        },
      },
    ],
  },
]

export default routes
