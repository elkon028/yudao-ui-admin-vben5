declare namespace DictVO {
  interface Type {
    id: number | undefined
    name: string
    type: string
    status: number
    remark: string
    createTime: Date
  }

  interface Data {
    id: number | undefined
    sort: number | undefined
    label: string
    value: boolean | number | string
    dictType: string
    status: number
    colorType: string
    cssClass: string
    remark: string
    createTime: Date
  }
}
