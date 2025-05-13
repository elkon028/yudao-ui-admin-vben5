declare namespace UserVO {
  interface BasicUser {
    /**
     * 用户Id
     */
    id: number
    /**
     * 部门Id
     */
    deptId: number
    /**
     * 头像
     */
    avatar: string
    /**
     * 用户昵称
     */
    nickname: string
  }

  /** 用户信息 */
  interface Info {
    user: BasicUser
    /**
     * 角色列表
     */
    roles: string[]
    /**
     * 菜单列表
     */
    menus: string[]
    /**
     * 权限列表
     */
    permissions: string[]
  }
}
