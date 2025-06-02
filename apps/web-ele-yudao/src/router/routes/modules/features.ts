import type { RouteRecordRaw } from 'vue-router'

import { $t } from '#/locales'

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'carbon:model-alt',
      order: -1,
      title: $t('menu.features.title'),
    },
    name: 'Features',
    path: '/features',
    children: [
      {
        name: 'FeaturesTinymce',
        path: 'tinymce',
        component: () => import('#/views/_features/tinymce/index.vue'),
        meta: {
          icon: 'carbon:code',
          title: $t('menu.features.tinymce'),
        },
      },
      {
        name: 'FeaturesTree',
        path: 'tree',
        component: () => import('#/views/_features/tree/index.vue'),
        meta: {
          icon: 'carbon:code',
          title: $t('menu.features.tree'),
        },
      },
    ],
  },
]

export default routes
