import { defineOverridesPreferences } from '@vben/preferences'

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
export const overridesPreferences = defineOverridesPreferences({
  // overrides
  app: {
    name: import.meta.env.VITE_APP_TITLE,
    accessMode: 'mixed', // backend | frontend | mixed
    enableRefreshToken: true,
    contentCompact: 'wide',
    contentPadding: 0,
    contentPaddingBottom: 0,
    contentPaddingLeft: 0,
    contentPaddingRight: 0,
    contentPaddingTop: 0,
  },
  breadcrumb: {
    styleType: 'background',
  },
  copyright: {
    enable: false,
    companyName: '',
    companySiteLink: '',
    date: '',
  },
  footer: {
    enable: false,
  },
  theme: {
    mode: 'light',
    radius: '0.25',
    builtinType: 'deep-green',
    semiDarkSidebar: true,
  },
  transition: {
    name: 'fade',
  },
})
