export interface FormColumn {
  type: string
  label: string
  field: string
  props?: Recordable
  options?: { value: any; label: string }[]
  placeholder?: string
}

export interface SearchFormProps {
  cols: number
  labelWidth?: number | string
  columns: FormColumn[]
  onSubmit?: (values: Recordable) => void
  onReset?: (values: Recordable) => void
}
