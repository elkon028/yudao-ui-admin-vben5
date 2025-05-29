import type { InsetType } from '#/utils'

export interface FormColumn {
  type: string
  label: string
  field: string
  props?: Recordable
  options?: { value: any; label: string }[]
  placeholder?: string
  [key: string]: any
}

export interface SearchFormProps {
  gap?: number | string
  padding?: InsetType | InsetType[]
  marginBottom?: number | string
  totalCols?: number
  baseCount?: number
  labelWidth?: number | string
  compact?: boolean
  reset?: boolean
  columns: FormColumn[]
  onSubmit?: (values: Recordable) => void
  onReset?: (values: Recordable) => void
}
