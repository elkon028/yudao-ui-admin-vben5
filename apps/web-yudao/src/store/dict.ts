import { defineStore } from 'pinia'

import { DictApi } from '#/api'
import { CACHE_KEY, useCache } from '#/hooks/web/useCache'

const { wsCache } = useCache('sessionStorage')

export interface DictState {
  dictMap: Recordable
}

export const useDictStore = defineStore('dict', {
  state: (): DictState => ({
    dictMap: {},
  }),
  getters: {
    getDictMap(): Recordable {
      const dictMap = wsCache.get(CACHE_KEY.DICT_CACHE)
      if (dictMap) {
        this.dictMap = dictMap
      }
      return this.dictMap
    },
  },
  actions: {
    async setDictMap() {
      const dictMap = wsCache.get(CACHE_KEY.DICT_CACHE)
      if (dictMap && Object.keys(dictMap).length > 0) {
        this.dictMap = dictMap
      } else {
        const res = await DictApi.getSimpleDictDataList()
        // 设置数据
        const dictDataMap: Recordable = {}
        res.forEach((dictData: DictVO.Data) => {
          // 获得 dictType 层级
          const enumValueObj = dictDataMap[dictData.dictType]
          if (!enumValueObj) {
            dictDataMap[dictData.dictType] = []
          }
          // 处理 dictValue 层级
          dictDataMap[dictData.dictType].push({
            value: dictData.value,
            label: dictData.label,
            colorType: dictData.colorType,
            cssClass: dictData.cssClass,
          })
        })
        this.dictMap = dictDataMap
        wsCache.set(CACHE_KEY.DICT_CACHE, dictDataMap, { exp: 60 }) // 60 秒 过期
      }
    },
    getDictByType(type: string) {
      if (!this.dictMap || Object.keys(this.dictMap).length === 0) {
        this.setDictMap()
      }
      return this.dictMap[type] || []
    },
    async resetDict() {
      wsCache.delete(CACHE_KEY.DICT_CACHE)
      this.setDictMap()
    },
  },
})
