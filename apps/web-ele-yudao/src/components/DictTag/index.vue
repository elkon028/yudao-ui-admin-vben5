<script lang="tsx">
import type { PropType } from 'vue'

import { defineComponent } from 'vue'

import { ElTag } from 'element-plus'

import { isValidColor } from '#/utils'
import { getDictOptions } from '#/utils/dict'

export default defineComponent({
  name: 'DictTag',
  props: {
    type: {
      type: String as PropType<string>,
      required: true,
    },
    value: {
      type: [String, Number, Boolean, Array],
      required: true,
    },
    // 字符串分隔符 只有当 props.value 传入值为字符串时有效
    separator: {
      type: String as PropType<string>,
      default: ',',
    },
    // 每个 tag 之间的间隔，默认为 5px，参考的 el-row 的 gutter
    gutter: {
      type: String as PropType<string>,
      default: '5px',
    },
  },
  setup: (props) => {
    const dictData = ref<DictVO.Data>()
    const getDictData = () => {
      let dictOptions: DictVO.Data[] = []
      dictOptions = getDictOptions(props.type)
      if (dictOptions && dictOptions.length === 0) return

      dictOptions.forEach((dict: DictVO.Data) => {
        if (dict.value === props.value.toString()) {
          if (`${dict.colorType}` === 'primary') dict.colorType = 'processing'
          else if (`${dict.colorType}` === 'danger') dict.colorType = 'error'
          else if (`${dict.colorType}` === 'info') dict.colorType = 'default'

          dictData.value = dict
        }
      })
    }

    const rederDictTag = () => {
      if (!props.type) return null

      // 解决自定义字典标签值为零时标签不渲染的问题
      if (props.value === undefined || props.value === null) return null

      getDictData()

      if (dictData.value === undefined) return null

      // 添加标签的文字颜色为白色，解决自定义背景颜色时标签文字看不清的问题 && isHexColor(dictData.value?.cssClass)
      return (
        <ElTag
          color={
            dictData.value?.colorType ??
            (dictData.value?.cssClass && isValidColor(dictData.value?.cssClass) ? dictData.value?.cssClass : '')
          }>
          {dictData.value?.label || ''}
        </ElTag>
      )
    }
    return () => rederDictTag()
  },
})
</script>
