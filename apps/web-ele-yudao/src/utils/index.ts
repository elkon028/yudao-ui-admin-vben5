import type { App, Component } from 'vue'

import type { AppRouteRecordRaw, RouteRecordStringComponent } from '@vben/types'

import { isHttpUrl } from '@vben/utils'

export * from './array'
export * from './date'
export * from './dict'
export * from './enums'
export * from './file'
export * from './style'
export * from './uuid'
export * from '@vben/utils'

export function noop() {}

export function isTenantEnable(): boolean {
  return import.meta.env.VITE_APP_TENANT_ENABLE === 'true'
}

export function isCaptchaEnable(): boolean {
  return import.meta.env.VITE_APP_CAPTCHA_ENABLE === 'true'
}

/**
 * 转换后端菜单数据为路由数据
 * @param menuList 后端菜单数据
 * @param parent 父级菜单
 * @returns 路由数据
 */
export function convertServerMenuToRouteRecordStringComponent(
  menuList: AppRouteRecordRaw[],
  parent = '',
): RouteRecordStringComponent[] {
  const menus: RouteRecordStringComponent[] = []
  menuList.forEach((menu) => {
    if (isHttpUrl(menu.path)) {
      // 处理顶级链接菜单
      const linkMenu: RouteRecordStringComponent = {
        component: menu.component === '@IFrame' ? 'IFrameView' : '',
        meta: {
          hideInMenu: !menu.visible,
          icon: menu.icon,
          link: menu.component === '@External' ? menu.path : undefined,
          iframeSrc: menu.component === '@IFrame' ? menu.path : undefined,
          orderNo: menu.sort,
          title: menu.name,
        },
        name: menu.name,
        path: `/${menu.path}/index`,
      }
      return menus.push(linkMenu)
    } else if (menu.children && menu.parentId === 0) {
      menu.component = 'BasicLayout'
    } else if (!menu.children) {
      menu.component = menu.component as string
    }
    if (menu.component === 'Layout') {
      menu.component = 'BasicLayout'
    }

    if (menu.children && menu.parentId !== 0) {
      menu.component = ''
    }

    // path
    if (parent) {
      menu.path = `${parent}/${menu.path}`
    }

    if (!menu.path.startsWith('/')) {
      menu.path = `/${menu.path}`
    }

    const buildMenu: RouteRecordStringComponent = {
      component: menu.component,
      meta: {
        hideInMenu: !menu.visible,
        icon: menu.icon,
        keepAlive: menu.keepAlive,
        orderNo: menu.sort,
        title: menu.name,
      },
      name: menu.name + menu.id, // add by 芋艿：防止 name 重复，加上 id
      path: menu.path,
    }

    if (menu.children && menu.children.length > 0) {
      buildMenu.children = convertServerMenuToRouteRecordStringComponent(menu.children, menu.path)
    }

    menus.push(buildMenu)
  })

  return menus
}

type EventShim = {
  new (...args: any[]): {
    $props: {
      onClick?: (...args: any[]) => void
    }
  }
}

export type WithInstall<T> = EventShim &
  T & {
    install(app: App): void
  }

export type CustomComponent = Component & { displayName?: string }

export const withInstall = <T extends CustomComponent>(component: T, alias?: string) => {
  ;(component as Record<string, unknown>).install = (app: App) => {
    const compName = component.name || component.displayName
    if (!compName) return
    app.component(compName, component)
    if (alias) {
      app.config.globalProperties[alias] = component
    }
  }
  return component as WithInstall<T>
}
