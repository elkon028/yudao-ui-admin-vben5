import type { InsetType } from '#/utils'

export interface FormColumn {
  api?: () => Promise<any>
  type: string
  /** label 文字 */
  label: string
  /** 字段名 */
  field: string
  props?: Recordable
  attrs?: Recordable
  options?: { value: any; label: string }[]
  placeholder?: string
  [key: string]: any
}

export interface SearchFormProps {
  /** 间距 */
  gap?: number | string
  padding?: InsetType | InsetType[]
  marginBottom?: number | string
  /** 表单 schema 总列数(含操作列) */
  totalCols?: number
  /** label 宽度 */
  labelWidth?: number | string
  border?: boolean
  /** 紧凑模式 */
  compact?: boolean
  /** 是否显示重置按钮 */
  reset?: boolean
  /** 表单 schema 数组 */
  schemas: FormColumn[]
  onSubmit?: (values: Recordable) => void
  onReset?: (values: Recordable) => void
}
