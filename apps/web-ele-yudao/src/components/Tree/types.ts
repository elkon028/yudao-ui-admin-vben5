import type { TreeData, TreeKey, TreeNode, TreeNodeData } from 'element-plus'

interface TreeProps {
  data: Recordable[]
  /** 自动将列表转为树结构 */
  transform?: boolean
  showCheckbox?: boolean
  checkStrictly?: boolean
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
