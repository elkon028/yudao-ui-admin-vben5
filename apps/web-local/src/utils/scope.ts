const Scopes = {
  // 设置是否需要验证API
  setVerifyApi: (value: number, status: boolean): number => {
    if (status) {
      return value | Scopes.VERIFY_API
    }
    return value & ~Scopes.VERIFY_API
  },

  // 设置是否需要验证菜单
  setVerifyMenus: (value: number, status: boolean): number => {
    if (status) {
      return value | Scopes.VERIFY_MENUS
    }
    return value & ~Scopes.VERIFY_MENUS
  },

  // 定义位掩码
  VERIFY_API: 1 << 1, // 0010 API接口 位掩码
  VERIFY_MENUS: 1, // 0001 菜单 位掩码

  // 检查是否需要验证所有
  verifyAll: (status: number): boolean => {
    return Scopes.verifyApi(status) && Scopes.verifyMenus(status)
  },

  // 检查是否需要验证API
  verifyApi: (status: number): boolean => {
    return (status & Scopes.VERIFY_API) === Scopes.VERIFY_API
  },

  // 检查是否需要验证菜单
  verifyMenus: (status: number): boolean => {
    return (status & Scopes.VERIFY_MENUS) === Scopes.VERIFY_MENUS
  },
}

export { Scopes }
