import { DiyPageVO } from '@/api/mall/promotion/diy/page'

import { requestClient } from '#/api/request'

export interface DiyTemplateVO {
  id?: number
  name: string
  used: boolean
  usedTime?: Date
  remark: string
  previewPicUrls: string[]
  property: string
}

export interface DiyTemplatePropertyVO extends DiyTemplateVO {
  pages: DiyPageVO[]
}

// 查询装修模板列表
export const getDiyTemplatePage = async (params: any) => {
  return await requestClient.get({ url: `/promotion/diy-template/page`, params })
}

// 查询装修模板详情
export const getDiyTemplate = async (id: number) => {
  return await requestClient.get({ url: `/promotion/diy-template/get?id=${id}` })
}

// 新增装修模板
export const createDiyTemplate = async (data: DiyTemplateVO) => {
  return await requestClient.post({ url: `/promotion/diy-template/create`, data })
}

// 修改装修模板
export const updateDiyTemplate = async (data: DiyTemplateVO) => {
  return await requestClient.put({ url: `/promotion/diy-template/update`, data })
}

// 删除装修模板
export const deleteDiyTemplate = async (id: number) => {
  return await requestClient.delete({ url: `/promotion/diy-template/delete?id=${id}` })
}

// 使用装修模板
export const useDiyTemplate = async (id: number) => {
  return await requestClient.put({ url: `/promotion/diy-template/use?id=${id}` })
}

// 获得装修模板属性
export const getDiyTemplateProperty = async (id: number) => {
  return await requestClient.get<DiyTemplatePropertyVO>({
    url: `/promotion/diy-template/get-property?id=${id}`,
  })
}

// 更新装修模板属性
export const updateDiyTemplateProperty = async (data: DiyTemplateVO) => {
  return await requestClient.put({ url: `/promotion/diy-template/update-property`, data })
}
