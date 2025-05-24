import type { SearchFormProps } from '#/components/SearchForm/types'

import SearchForm from '#/components/SearchForm/index.vue'

export const useSearchForm = (options: null | SearchFormProps | undefined): [typeof Form, Ref<Recordable>] => {
  const { totalCols = 3, baseCount = 3, labelWidth = 80, columns = [] } = options || {}

  const formValues = ref<Recordable>({})

  const onSubmit = (values: Recordable) => {
    formValues.value = values
    options?.onSubmit?.(values)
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
            totalCols,
            baseCount,
            labelWidth,
            ...props,
            ...attrs,
            columns,
            onReady,
            onSubmit,
            onReset: onSubmit,
          },
          slots,
        )
    },
    { name: 'SearchForm', inheritAttrs: false },
  )

  return [Form, formValues]
}
