import { watch } from 'vue'

import { preferences, usePreferences } from '@vben/preferences'
import { convertToRgb } from '@vben/utils'

/**
 * 更新 CSS 变量的函数
 * @param variables 要更新的 CSS 变量与其新值的映射
 */
function updateCSSVariables(variables: { [key: string]: number | string }, id = '__vben-styles__'): void {
  // 获取或创建内联样式表元素
  const styleElement = document.querySelector(`#${id}`) || document.createElement('style')

  styleElement.id = id

  // 构建要更新的 CSS 变量的样式文本
  let cssText = ':root {'
  for (const key in variables) {
    if (Object.prototype.hasOwnProperty.call(variables, key)) {
      cssText += `${key}: ${variables[key]};`
    }
  }
  cssText += '}'

  // 将样式文本赋值给内联样式表
  styleElement.textContent = cssText

  // 将内联样式表添加到文档头部
  if (!document.querySelector(`#${id}`)) {
    setTimeout(() => {
      document.head.append(styleElement)
    })
  }
}

/**
 * 对 ElementPlus CSS变量做适配
 * 更多 CSS 变量可在 src/styles/element-ui.scss 中定义
 * @param void
 */
export function useElementPlusDesignTokens() {
  const { isDark } = usePreferences()
  const rootStyles = getComputedStyle(document.documentElement)

  const getCssVariableValueRaw = (variable: string) => {
    return rootStyles.getPropertyValue(variable)
  }

  const getCssVariableValue = (variable: string, isColor: boolean = true) => {
    const value = getCssVariableValueRaw(variable)
    return isColor ? convertToRgb(`hsl(${value})`) : value
  }

  watch(
    () => preferences.theme,
    () => {
      const background = getCssVariableValue('--background')
      const border = getCssVariableValue('--border')
      const accent = getCssVariableValue('--accent')

      const variables: Record<string, string> = {
        '--el-bg-color': background,
        '--el-bg-color-overlay': getCssVariableValue('--popover'),
        '--el-bg-color-page': getCssVariableValue('--background-deep'),
        '--el-border-color': border,
        '--el-border-color-dark': border,
        '--el-border-color-extra-light': border,
        '--el-border-color-hover': accent,
        '--el-border-color-light': border,
        '--el-border-color-lighter': border,

        '--el-border-radius-base': getCssVariableValue('--radius', false),
        '--el-color-danger': getCssVariableValue('--destructive-500'),
        '--el-color-danger-dark-2': getCssVariableValue('--destructive'),
        '--el-color-danger-light-3': getCssVariableValue('--destructive-400'),
        '--el-color-danger-light-5': getCssVariableValue('--destructive-300'),
        '--el-color-danger-light-7': getCssVariableValue('--destructive-200'),
        '--el-color-danger-light-8': isDark.value ? border : getCssVariableValue('--destructive-100'),
        '--el-color-danger-light-9': isDark.value ? accent : getCssVariableValue('--destructive-50'),

        '--el-color-error': getCssVariableValue('--destructive-500'),
        '--el-color-error-dark-2': getCssVariableValue('--destructive'),
        '--el-color-error-light-3': getCssVariableValue('--destructive-400'),
        '--el-color-error-light-5': getCssVariableValue('--destructive-300'),
        '--el-color-error-light-7': getCssVariableValue('--destructive-200'),
        '--el-color-error-light-8': isDark.value ? border : getCssVariableValue('--destructive-100'),
        '--el-color-error-light-9': isDark.value ? accent : getCssVariableValue('--destructive-50'),

        '--el-color-info-light-8': border,
        '--el-color-info-light-9': getCssVariableValue('--info'), // getCssVariableValue('--secondary'),

        '--el-color-primary': getCssVariableValue('--primary-500'),
        '--el-color-primary-dark-2': getCssVariableValue('--primary'),
        '--el-color-primary-light-3': getCssVariableValue('--primary-400'),
        '--el-color-primary-light-5': getCssVariableValue('--primary-300'),
        '--el-color-primary-light-7': getCssVariableValue('--primary-200'),
        '--el-color-primary-light-8': isDark.value ? border : getCssVariableValue('--primary-100'),
        '--el-color-primary-light-9': isDark.value ? accent : getCssVariableValue('--primary-50'),

        '--el-color-success': getCssVariableValue('--success-500'),
        '--el-color-success-dark-2': getCssVariableValue('--success'),
        '--el-color-success-light-3': getCssVariableValue('--success-400'),
        '--el-color-success-light-5': getCssVariableValue('--success-300'),
        '--el-color-success-light-7': getCssVariableValue('--success-200'),
        '--el-color-success-light-8': isDark.value ? border : getCssVariableValue('--success-100'),
        '--el-color-success-light-9': isDark.value ? accent : getCssVariableValue('--success-50'),

        '--el-color-warning': getCssVariableValue('--warning-500'),
        '--el-color-warning-dark-2': getCssVariableValue('--warning'),
        '--el-color-warning-light-3': getCssVariableValue('--warning-400'),
        '--el-color-warning-light-5': getCssVariableValue('--warning-300'),
        '--el-color-warning-light-7': getCssVariableValue('--warning-200'),
        '--el-color-warning-light-8': isDark.value ? border : getCssVariableValue('--warning-100'),
        '--el-color-warning-light-9': isDark.value ? accent : getCssVariableValue('--warning-50'),

        '--el-fill-color': getCssVariableValue('--accent'),
        '--el-fill-color-blank': background,
        '--el-fill-color-light': getCssVariableValue('--accent'),
        '--el-fill-color-lighter': getCssVariableValue('--accent-lighter'),

        // 解决ElLoading背景色问题
        '--el-mask-color': isDark.value ? 'rgba(0,0,0,.8)' : 'rgba(255,255,255,.9)',

        '--el-text-color-primary': getCssVariableValue('--foreground'),

        '--el-text-color-regular': getCssVariableValue('--foreground'),
      }
      updateCSSVariables(variables, `__vben_design_styles__`)
    },
    { immediate: true },
  )
}
