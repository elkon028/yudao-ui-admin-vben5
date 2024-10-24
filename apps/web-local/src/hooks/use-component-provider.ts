import { ElCard, ElDatePicker, ElLink } from 'element-plus'

/**
 * 单个组件全局默认 props 设置
 */
export function useComponentProvider() {
  ElLink.props.underline = false
  ElCard.props.shadow = 'never'
  ElDatePicker.props.format = 'YYYY/MM/DD'
  ElDatePicker.props.valueFormat = 'YYYY/MM/DD'
  ElDatePicker.props.startPlaceholder = '开始日期'
  ElDatePicker.props.endPlaceholder = '结束日期'
}
