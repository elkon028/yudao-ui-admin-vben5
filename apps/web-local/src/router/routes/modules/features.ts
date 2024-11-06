import type { RouteRecordRaw } from 'vue-router'

import { BasicLayout } from '#/layouts'

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'fluent:device-meeting-room-remote-24-regular',
      order: 1000,
      title: '视频会议',
      badgeType: 'dot',
      hideInBreadcrumb: true,
      hideChildrenInMenu: true,
    },
    name: 'WebRTC',
    path: '/WebRTC',
    redirect: '/meeting',
    children: [
      {
        meta: {
          icon: 'fluent:device-meeting-room-remote-24-regular',
          title: '视频会议',
        },
        name: 'Meeting',
        path: '/meeting',
        component: () => import('#/views/meeting/index.vue'),
      },
      {
        meta: {
          icon: 'fluent:device-meeting-room-remote-24-regular',
          title: '进入会议',
          hideInTab: true,
          activePath: '/meeting',
        },
        name: 'MeetingRoom',
        path: '/meeting/room',
        component: () => import('#/views/meeting/room.vue'),
      },
    ],
  },
  {
    component: BasicLayout,
    meta: {
      order: 1000,
      title: '终端',
      icon: 'carbon:terminal',
      badgeType: 'dot',
      hideInBreadcrumb: true,
      hideChildrenInMenu: true,
    },
    name: 'WebSSH',
    path: '/WebSSH',
    redirect: '/xterm',
    children: [
      {
        name: 'Xterm',
        path: '/xterm',
        component: () => import('#/views/xterm/index.vue'),
        meta: {
          icon: 'carbon:terminal',
          title: '终端',
          keepAlive: true,
        },
      },
    ],
  },
]

export default routes
