export interface FormColumn {
  type: string
  label: string
  field: string
  props?: Recordable
  options?: { value: any; label: string }[]
  placeholder?: string
}

export interface SearchFormProps {
  totalCols?: number
  baseCount?: number
  columns: FormColumn[]
  labelWidth?: number | string
  compact?: boolean
  reset?: boolean
  onSubmit?: (values: Recordable) => void
  onReset?: (values: Recordable) => void
}
