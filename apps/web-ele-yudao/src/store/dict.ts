import { acceptHMRUpdate, defineStore } from 'pinia'

import { SystemDictDataApi } from '#/api'

export interface DictCacheItem {
  // dictType: string
  colorType?: '' | 'danger' | 'info' | 'success' | 'warning'
  cssClass?: string
  label: string
  value: boolean | number | string
}

export type DictCacheGroup = Record<string, DictCacheItem[]>

interface DictState {
  dictCache: DictCacheGroup
}

export const useDictStore = defineStore('dict', {
  actions: {
    getDictData(dictType: string, value: any) {
      const dict = this.dictCache[dictType]
      if (!dict) {
        return undefined
      }
      return dict.find((d) => d.value === value || d.value === value.toString()) ?? undefined
    },
    getDictOptions(dictType: string) {
      const dictOptions = this.dictCache[dictType]
      if (!dictOptions) {
        return []
      }
      return dictOptions
    },
    setDictCache(dicts: DictCacheGroup) {
      this.dictCache = dicts
    },
    fetchDictCacheData() {
      SystemDictDataApi.getSimpleDictDataList().then((dicts: SystemDictDataApi.SystemDictDataApi.DictData[]) => {
        const dictCacheData: DictCacheGroup = {}
        dicts.forEach((dict) => {
          dictCacheData[dict.dictType] = dicts
            .filter((d) => d.dictType === dict.dictType)
            .map((d) => ({
              colorType: d.colorType,
              cssClass: d.cssClass,
              label: d.label,
              value: d.value,
            }))
        })
        this.setDictCache(dictCacheData)
      })
    },
  },
  persist: {
    // 持久化
    pick: ['dictCache'],
  },
  state: (): DictState => ({
    dictCache: {},
  }),
})

// 解决热更新问题
const hot = import.meta.hot
if (hot) {
  hot.accept(acceptHMRUpdate(useDictStore, hot))
}
