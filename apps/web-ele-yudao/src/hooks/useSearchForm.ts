import type { SearchFormProps } from '#/components/SearchForm/types'

import SearchForm from '#/components/SearchForm/index.vue'

export const useSearchForm = (options: null | SearchFormProps | undefined): [typeof Form, Ref<Recordable>] => {
  const {
    gap = 16,
    padding = 16,
    marginBottom = 16,
    totalCols = 4,
    labelWidth = 80,
    compact = false,
    reset = true,
    schemas = [],
  } = options || {}

  const formValues = ref<Recordable>({})

  const onSubmit = (values: Recordable) => {
    formValues.value = values
    options?.onSubmit?.(values)
  }

  const onReset = (values: Recordable) => {
    onSubmit(values)
  }

  const onReady = (values: Recordable) => {
    formValues.value = values
  }

  const Form = defineComponent(
    (props, { attrs, slots }) => {
      return () =>
        h(
          SearchForm,
          {
            gap,
            padding,
            marginBottom,
            totalCols,
            labelWidth,
            compact,
            reset,
            schemas,
            onReady,
            onSubmit,
            onReset,
            ...props,
            ...attrs,
          },
          slots,
        )
    },
    { name: 'SearchForm', inheritAttrs: false },
  )

  return [Form, formValues]
}
