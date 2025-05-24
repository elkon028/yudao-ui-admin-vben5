import type { RouteRecordRaw } from 'vue-router'

import { $t } from '#/locales'

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'carbon:settings',
      order: -1,
      title: $t('menu.system.title'),
    },
    name: 'System',
    path: '/system',
    children: [
      {
        name: 'SystemTenant',
        path: 'tenant',
        meta: {
          icon: 'carbon:stay-inside',
          title: $t('menu.system.tenant.title'),
        },
        children: [
          {
            name: 'SystemTenantList',
            path: 'list',
            component: () => import('#/views/system/tenant/index.vue'),
            meta: {
              icon: 'carbon:license-third-party',
              title: $t('menu.system.tenant.list'),
            },
          },
          {
            name: 'SystemTenantPackage',
            path: 'package',
            component: () => import('#/views/system/tenantPackage/index.vue'),
            meta: {
              icon: 'carbon:money',
              title: $t('menu.system.tenant.package'),
            },
          },
        ],
      },
      {
        name: 'SystemUser',
        path: 'user',
        component: () => import('#/views/system/user/index.vue'),
        meta: {
          icon: 'lucide:users',
          title: $t('menu.system.user'),
        },
      },
      {
        name: 'SystemRole',
        path: 'role',
        component: () => import('#/views/system/role/index.vue'),
        meta: {
          icon: 'carbon:user-role',
          title: $t('menu.system.role'),
        },
      },
      {
        name: 'SystemDept',
        path: 'dept',
        component: () => import('#/views/system/dept/index.vue'),
        meta: {
          icon: 'carbon:identification',
          title: $t('menu.system.dept'),
        },
      },
      {
        name: 'SystemPost',
        path: 'post',
        component: () => import('#/views/system/post/index.vue'),
        meta: {
          icon: 'carbon:document-horizontal',
          title: $t('menu.system.post'),
        },
      },
      {
        name: 'SystemDict',
        path: 'dict',
        component: () => import('#/views/system/dict/index.vue'),
        meta: {
          icon: 'ep:collection',
          title: $t('menu.system.dict'),
        },
      },
      {
        name: 'SystemSocial',
        path: 'social',
        meta: {
          icon: 'carbon:ibm-secure-infrastructure-on-vpc-for-regulated-industries',
          title: $t('menu.system.social.title'),
        },
        children: [
          {
            name: 'SystemSocialClient',
            path: 'client',
            component: () => import('#/views/system/social/client/index.vue'),
            meta: {
              icon: 'carbon:ibm-cloud-app-id',
              title: $t('menu.system.social.client'),
            },
          },
          {
            name: 'SystemSocialUser',
            path: 'user',
            component: () => import('#/views/system/social/user/index.vue'),
            meta: {
              icon: 'carbon:license-third-party',
              title: $t('menu.system.social.user'),
            },
          },
        ],
      },
    ],
  },
]

export default routes
