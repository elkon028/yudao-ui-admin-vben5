import type { TreeData, TreeKey, TreeNode, TreeNodeData } from 'element-plus'

interface TreeProps {
  data: Recordable[]
  modelValue: TreeKey | TreeKey[]
  /** 返回叶子节点: true */
  leafed?: boolean
  /** 自动将列表转为树结构: true */
  transform?: boolean
  /** 是否多选: false */
  showCheckbox?: boolean
  /** 是否父子联动: true */
  strictly?: boolean
  props?: {
    label: string
    value: string
    disabled?: string
    children?: string
    class?: (
      data: TreeNodeData,
      node: TreeNode,
    ) =>
      | string
      | {
          [key: string]: boolean
        }
  }
}

interface TreeInfoType {
  checkedKeys: TreeKey[]
  checkedNodes: TreeData
  halfCheckedKeys: TreeKey[]
  halfCheckedNodes: TreeData
}

export type { TreeData, TreeInfoType, TreeKey, TreeNode, TreeNodeData, TreeProps }
