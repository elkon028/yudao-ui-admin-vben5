export type InsetType = number | string | undefined

export function addUnit(num: number | string, unit: string = 'px') {
  return Number.isNaN(Number(num)) ? `${num}` : `${num}${unit}`
}

/**
 * 生成 margin、padding 值样式
 * - 支持传入数组/单个值，自动生成四个方向的样式
 * - getInsetStyle([10, 20, '30px', '40rem']) => '10px 20px 30px 40rem'
 * - getInsetStyle([10, 20]) => '10px 20px 10px 20px'
 * - getInsetStyle(10) => '10px 10px 10px 10px'
 * - getInsetStyle('10px') => '10px 10px 10px 10px'
 * @param inset
 * @return string
 */
export const getInsetStyle = (inset: InsetType[] | number | string) => {
  let bottom: InsetType, left: InsetType, right: InsetType, top: InsetType

  if (Array.isArray(inset)) {
    ;[top, right = top, bottom = top, left = right] = inset
  } else {
    top = right = bottom = left = inset
  }

  return [top, right, bottom, left].map((v) => addUnit(v!)).join(' ')
}
