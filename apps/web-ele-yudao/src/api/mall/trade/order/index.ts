import { requestClient } from '#/api/request'

export interface OrderLogRespVO {
  content?: string
  createTime?: Date
  userType?: number
}

export interface ProductPropertiesVO {
  propertyId?: null | number // 属性的编号
  propertyName?: string // 属性的名称
  valueId?: null | number // 属性值的编号
  valueName?: string // 属性值的名称
}

export interface OrderItemRespVO {
  // ========== 订单项基本信息 ==========
  id?: null | number // 编号
  userId?: null | number // 用户编号
  orderId?: null | number // 订单编号
  // ========== 商品基本信息 ==========
  spuId?: null | number // 商品 SPU 编号
  spuName?: string // 商品 SPU 名称
  skuId?: null | number // 商品 SKU 编号
  picUrl?: string // 商品图片
  count?: null | number // 购买数量
  // ========== 价格 + 支付基本信息 ==========
  originalPrice?: null | number // 商品原价（总）
  originalUnitPrice?: null | number // 商品原价（单）
  discountPrice?: null | number // 商品优惠（总）
  payPrice?: null | number // 商品实付金额（总）
  orderPartPrice?: null | number // 子订单分摊金额（总）
  orderDividePrice?: null | number // 分摊后子订单实付金额（总）
  // ========== 营销基本信息 ==========
  // TODO 芋艿：在捉摸一下
  // ========== 售后基本信息 ==========
  afterSaleStatus?: null | number // 售后状态
  properties?: ProductPropertiesVO[] // 属性数组
}

export interface OrderVO {
  // ========== 订单基本信息 ==========
  id?: null | number // 订单编号
  no?: string // 订单流水号
  createTime?: Date | null // 下单时间
  type?: null | number // 订单类型
  terminal?: null | number // 订单来源
  userId?: null | number // 用户编号
  userIp?: string // 用户 IP
  userRemark?: string // 用户备注
  status?: null | number // 订单状态
  productCount?: null | number // 购买的商品数量
  finishTime?: Date | null // 订单完成时间
  cancelTime?: Date | null // 订单取消时间
  cancelType?: null | number // 取消类型
  remark?: string // 商家备注

  // ========== 价格 + 支付基本信息 ==========
  payOrderId?: null | number // 支付订单编号
  payStatus?: boolean // 是否已支付
  payTime?: Date | null // 付款时间
  payChannelCode?: string // 支付渠道
  totalPrice?: null | number // 商品原价（总）
  discountPrice?: null | number // 订单优惠（总）
  deliveryPrice?: null | number // 运费金额
  adjustPrice?: null | number // 订单调价（总）
  payPrice?: null | number // 应付金额（总）
  // ========== 收件 + 物流基本信息 ==========
  deliveryType?: null | number // 发货方式
  pickUpStoreId?: number // 自提门店编号
  pickUpVerifyCode?: string // 自提核销码
  deliveryTemplateId?: null | number // 配送模板编号
  logisticsId?: null | number // 发货物流公司编号
  logisticsNo?: string // 发货物流单号
  deliveryTime?: Date | null // 发货时间
  receiveTime?: Date | null // 收货时间
  receiverName?: string // 收件人名称
  receiverMobile?: string // 收件人手机
  receiverPostCode?: null | number // 收件人邮编
  receiverAreaId?: null | number // 收件人地区编号
  receiverAreaName?: string // 收件人地区名字
  receiverDetailAddress?: string // 收件人详细地址

  // ========== 售后基本信息 ==========
  afterSaleStatus?: null | number // 售后状态
  refundPrice?: null | number // 退款金额

  // ========== 营销基本信息 ==========
  couponId?: null | number // 优惠劵编号
  couponPrice?: null | number // 优惠劵减免金额
  pointPrice?: null | number // 积分抵扣的金额
  vipPrice?: null | number // VIP 减免金额

  items?: OrderItemRespVO[] // 订单项列表
  // 下单用户信息
  user?: {
    id?: null | number
    nickname?: string
    avatar?: string
  }
  // 推广用户信息
  brokerageUser?: {
    id?: null | number
    nickname?: string
    avatar?: string
  }
  // 订单操作日志
  logs?: OrderLogRespVO[]
}

/** 交易订单统计 */
export interface TradeOrderSummaryRespVO {
  /** 订单数量 */
  orderCount?: number
  /** 订单金额 */
  orderPayPrice?: string
  /** 退款单数 */
  afterSaleCount?: number
  /** 退款金额 */
  afterSalePrice?: string
}

export interface DeliveryVO {
  id?: number // 订单编号
  logisticsId: null | number // 物流公司编号
  logisticsNo: string // 物流编号
}

// 查询交易订单列表
export const getOrderPage = async (params: any) => {
  return await requestClient.get(`/trade/order/page`, { params })
}

// 查询交易订单统计
export const getOrderSummary = async (params: any) => {
  return await requestClient.get<TradeOrderSummaryRespVO>(`/trade/order/summary`, { params })
}

// 查询交易订单详情
export const getOrder = async (id: null | number) => {
  return await requestClient.get<OrderVO>(`/trade/order/get-detail?id=${id}`)
}

// 查询交易订单物流详情
export const getExpressTrackList = async (id: null | number) => {
  return await requestClient.get<any[]>(`/trade/order/get-express-track-list?id=${id}`)
}

// 订单发货
export const deliveryOrder = async (data: DeliveryVO) => {
  return await requestClient.put(`/trade/order/delivery`, data)
}

// 订单备注
export const updateOrderRemark = async (data: any) => {
  return await requestClient.put(`/trade/order/update-remark`, data)
}

// 订单调价
export const updateOrderPrice = async (data: any) => {
  return await requestClient.put(`/trade/order/update-price`, data)
}

// 修改订单地址
export const updateOrderAddress = async (data: any) => {
  return await requestClient.put(`/trade/order/update-address`, data)
}

// 订单核销
export const pickUpOrder = async (id: number) => {
  return await requestClient.put(`/trade/order/pick-up-by-id?id=${id}`)
}

// 订单核销
export const pickUpOrderByVerifyCode = async (pickUpVerifyCode: string) => {
  return await requestClient.put(`/trade/order/pick-up-by-verify-code`, {
    params: { pickUpVerifyCode },
  })
}

// 查询核销码对应的订单
export const getOrderByPickUpVerifyCode = async (pickUpVerifyCode: string) => {
  return await requestClient.get<OrderVO>(`/trade/order/get-by-pick-up-verify-code`, {
    params: { pickUpVerifyCode },
  })
}
