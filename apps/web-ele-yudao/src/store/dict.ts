import type { SystemDictData } from '#/api'

import { acceptHMRUpdate, defineStore } from 'pinia'

import { SystemDictDataApi } from '#/api'

export type DictCacheGroup = Record<string, SystemDictData.DictData[]>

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
      SystemDictDataApi.getSimpleDictDataList().then((dicts: SystemDictData.DictData[]) => {
        const dictCacheData: DictCacheGroup = {}
        dicts.forEach((dict) => {
          dictCacheData[dict.dictType] = dicts
            .filter((d) => d.dictType === dict.dictType)
            .map((d) => {
              const { colorType, cssClass, label, value } = d
              return { colorType, cssClass, label, value } as SystemDictData.DictData
            })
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
