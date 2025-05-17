import type { SearchFormProps } from '#/components/SearchForm/types'

import SearchForm from '#/components/SearchForm/index.vue'

export const useSearchForm = (options: SearchFormProps) => {
  const { cols, labelWidth, columns } = options
  const formValues = ref<Recordable>({})
  const onSubmit = (values: Recordable) => {
    formValues.value = values
    options.onSubmit?.(values)
  }

  const emitValues = (values: Recordable) => {
    formValues.value = values
  }

  const Form = defineComponent(
    (props, { attrs, slots }) => {
      return () =>
        h(
          SearchForm,
          {
            ...props,
            ...attrs,
            cols,
            labelWidth,
            columns,
            onSubmit,
            onReset: emitValues,
            onReady: emitValues,
          },
          slots,
        )
    },
    { name: 'SearchForm', inheritAttrs: false },
  )

  return [Form, formValues]
}
