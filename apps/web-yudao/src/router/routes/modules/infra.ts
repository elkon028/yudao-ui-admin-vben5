import type { RouteRecordRaw } from 'vue-router'

import { $t } from '#/locales'

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'carbon:cloud-satellite-config',
      order: -1,
      title: $t('menu.infra.title'),
    },
    name: 'Infra',
    path: '/infra',
    children: [
      {
        name: 'InfraCodegen',
        path: 'codegen',
        component: () => import('#/views/infra/codegen/index.vue'),
        meta: {
          icon: 'carbon:ibm-vsi-on-vpc-for-regulated-industries',
          title: $t('menu.infra.codegen'),
        },
      },
    ],
  },
]

export default routes
