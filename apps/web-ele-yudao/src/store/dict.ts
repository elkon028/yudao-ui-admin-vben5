import { defineStore } from 'pinia'

import { SystemDictDataApi } from '#/api'
import { CACHE_KEY, useCache } from '#/hooks/useCache'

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
      const dictMap = wsCache.getItem(CACHE_KEY.DICT_CACHE)
      if (dictMap) {
        this.dictMap = dictMap
      }
      return this.dictMap
    },
  },
  actions: {
    async fetchDictMap() {
      const res = await SystemDictDataApi.getSimpleDictDataList()
      // 设置数据
      const dictDataMap: Recordable = {}
      res.forEach((dictData: SystemDictDataApi.SystemDictDataApi.DictData) => {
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
      wsCache.setItem(CACHE_KEY.DICT_CACHE, dictDataMap, 60 * 1000) // 60 秒 过期
    },
    async setDictMap() {
      const dictMap = wsCache.getItem(CACHE_KEY.DICT_CACHE)
      if (dictMap && Object.keys(dictMap).length > 0) {
        this.dictMap = dictMap
      } else {
        await this.fetchDictMap()
      }
    },
    getDictByType(type: string) {
      if (!this.dictMap || Object.keys(this.dictMap).length === 0) {
        this.setDictMap()
      }
      return this.dictMap[type] || []
    },
    async resetDict() {
      wsCache.removeItem(CACHE_KEY.DICT_CACHE)
      this.setDictMap()
    },
  },
})
