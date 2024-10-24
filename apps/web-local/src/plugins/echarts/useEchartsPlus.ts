import type { EChartsOption } from './echarts'

import { usePreferences } from '@vben/preferences'

import { addUnit } from '#/utils'

import echarts from './echarts'

export const EchartsPlusUI = defineComponent({
  name: 'EchartsPlusUI',
  inheritAttrs: false,
  props: {
    width: {
      type: [Number, String],
      default: '100%',
    },
    height: {
      type: [Number, String],
      default: '300px',
    },
  },
  setup(props, { attrs }) {
    return () => {
      return h('div', {
        ...attrs,
        class: 'echarts-plus-container',
        style: { width: addUnit(props.width), height: addUnit(props.height) },
      })
    }
  },
})

export const useEchartsPlus = (chartRef: Ref<null | typeof EchartsPlusUI>, options: EChartsOption) => {
  let chartInstance: echarts.ECharts | null = null
  const { isDark } = usePreferences()

  const initCharts = () => {
    chartInstance?.dispose()
    if (chartRef.value) {
      chartInstance = echarts.init(chartRef.value.$el, isDark.value ? 'dark' : null)
      chartInstance.setOption(options)
    }
  }

  const chartResize = () => {
    chartInstance?.resize({
      animation: { duration: 300, easing: 'quadraticIn' },
    })
  }
  const resizeHandler: () => void = useDebounceFn(chartResize, 200)
  const { stop: stopResizeObserver } = useResizeObserver(chartRef as never, resizeHandler)

  tryOnMounted(() => {
    initCharts()
  }, true)

  tryOnUnmounted(() => {
    chartInstance?.dispose()
    stopResizeObserver()
  })

  watch(isDark, () => {
    initCharts()
  })

  const updateOptions = (options: EChartsOption) => {
    chartInstance?.setOption(options)
  }

  const dispatchAction = (options: echarts.Payload) => {
    chartInstance?.dispatchAction(options)
  }

  const getDataURL = () => {
    return chartInstance?.getDataURL()
  }

  const getChartInstance = () => {
    return chartInstance
  }

  return { updateOptions, dispatchAction, getChartInstance, getDataURL }
}
