import type { RouteRecordRaw } from 'vue-router'

import { BasicLayout } from '#/layouts'

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 2,
      title: '系统管理',
    },
    name: 'SystemMange',
    path: '/system',
    children: [
      {
        name: 'SystemUsers',
        path: '/system/users',
        meta: { title: '用户管理' },
        component: () => import('#/views/system/users/index.vue'),
      },
      {
        name: 'SystemRoles',
        path: '/system/roles',
        meta: { title: '角色管理' },
        component: () => import('#/views/system/roles/index.vue'),
      },
      {
        name: 'SystemDepts',
        path: '/system/depts',
        meta: { title: '部门管理' },
        component: () => import('#/views/system/depts/index.vue'),
      },
      {
        name: 'SystemTasks',
        path: '/system/tasks',
        meta: { title: '任务管理' },
        component: () => import('#/views/system/tasks/index.vue'),
      },
    ],
  },
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 2,
      title: '系统监控',
    },
    name: 'SystemMonitor',
    path: '/system/monitor',
    children: [
      {
        name: 'SystemMonitorRedis',
        path: '/system/monitor/redis',
        meta: { title: 'Redis监控' },
        component: () => import('#/views/system/monitor/redis.vue'),
      },
    ],
  },
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 2,
      title: '日志管理',
    },
    name: 'SystemLogs',
    path: '/system/logs',
    children: [
      {
        name: 'SystemLoginLogs',
        path: '/system/logs/login',
        meta: { title: '登录日志' },
        component: () => import('#/views/system/logs/login.vue'),
      },
      {
        name: 'SystemOperaLogs',
        path: '/system/logs/opera',
        meta: { title: '访问日志' },
        component: () => import('#/views/system/logs/opera.vue'),
      },
    ],
  },
]

export default routes
