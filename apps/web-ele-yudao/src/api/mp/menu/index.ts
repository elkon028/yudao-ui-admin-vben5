import { requestClient } from '#/api/request'

// 获得公众号菜单列表
export const getMenuList = (accountId) => {
  return requestClient.get({
    url: `/mp/menu/list?accountId=${accountId}`,
  })
}

// 保存公众号菜单
export const saveMenu = (accountId, menus) => {
  return requestClient.post({
    url: '/mp/menu/save',
    data: {
      accountId,
      menus,
    },
  })
}

// 删除公众号菜单
export const deleteMenu = (accountId) => {
  return requestClient.delete({
    url: `/mp/menu/delete?accountId=${accountId}`,
  })
}
