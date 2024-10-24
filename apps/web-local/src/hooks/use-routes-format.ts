import type { RouteRecordRaw } from 'vue-router'

import { $t } from '#/locales'

export function useRoutesFormat(routes: RouteRecordRaw[] = [], callback?: (route: KeyValue) => void) {
  return routes.map((route) => {
    const rawRoutes: KeyValue = {
      label: $t(route.meta?.title || '') || route.name,
      path: route.path,
      children: [],
    }

    callback && callback(rawRoutes)

    if (route.children && route.children.length > 0) {
      rawRoutes.children = useRoutesFormat(route.children, callback)
    }

    return rawRoutes
  })
}
