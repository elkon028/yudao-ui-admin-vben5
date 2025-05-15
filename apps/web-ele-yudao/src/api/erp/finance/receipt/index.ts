import { requestClient } from '#/api/request'

// ERP 收款单 VO
export interface FinanceReceiptVO {
  id: number // 收款单编号
  no: string // 收款单号
  customerId: number // 客户编号
  receiptTime: Date // 收款时间
  totalPrice: number // 合计金额，单位：元
  status: number // 状态
  remark: string // 备注
}

// ERP 收款单 API
export const FinanceReceiptApi = {
  // 查询收款单分页
  getFinanceReceiptPage: async (params: any) => {
    return await requestClient.get(`/erp/finance-receipt/page`, { params })
  },

  // 查询收款单详情
  getFinanceReceipt: async (id: number) => {
    return await requestClient.get(`/erp/finance-receipt/get?id=${id}`)
  },

  // 新增收款单
  createFinanceReceipt: async (data: FinanceReceiptVO) => {
    return await requestClient.post(`/erp/finance-receipt/create`, data)
  },

  // 修改收款单
  updateFinanceReceipt: async (data: FinanceReceiptVO) => {
    return await requestClient.put(`/erp/finance-receipt/update`, data)
  },

  // 更新收款单的状态
  updateFinanceReceiptStatus: async (id: number, status: number) => {
    return await requestClient.put(`/erp/finance-receipt/update-status`, {
      params: {
        id,
        status,
      },
    })
  },

  // 删除收款单
  deleteFinanceReceipt: async (ids: number[]) => {
    return await requestClient.delete(`/erp/finance-receipt/delete`, {
      params: {
        ids: ids.join(','),
      },
    })
  },

  // 导出收款单 Excel
  exportFinanceReceipt: async (params: any) => {
    return await requestClient.download(`/erp/finance-receipt/export-excel`, { params })
  },
}
