import { requestClient } from '#/api/request'

// TODO @dhb52：vo 缺少

// 删除优惠劵
export const deleteCoupon = async (id: number) => {
  return requestClient.delete({
    url: `/promotion/coupon/delete?id=${id}`,
  })
}

// 获得优惠劵分页
export const getCouponPage = async (params: PageParam) => {
  return requestClient.get({
    url: '/promotion/coupon/page',
    params,
  })
}

// 发送优惠券
export const sendCoupon = async (data: any) => {
  return requestClient.post({
    url: '/promotion/coupon/send',
    data,
  })
}
