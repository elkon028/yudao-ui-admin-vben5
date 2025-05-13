export const treeDefaultProps = {
  id: 'id',
  label: 'name',
  children: 'children',
}

/**
 * 数组转树型结构-高性能
 * - 附加的返回属性
 *  - depth 层级
 *  - count 子节点数
 *  - root 根节点
 *  - parent 父节点
 *  - path 路径[]
 * @export
 * @param {Recordable[]} items 对象数组
 * @param {string} parentField 父ID字段名
 * @param {((current: Recordable, parent: Recordable | null) => void)} [callback] 回调函数
 * @return {*} {Recordable[]}
 */
export function arrayToTree(
  items: Recordable[],
  parentField: string = 'parentId',
  callback?: (current: Recordable, parent: null | Recordable | undefined) => void,
): Recordable[] {
  // 创建一个映射来存储节点(比使用 Map 更快)
  const idNodeMap: { [key: string]: Recordable } = {}
  const roots: Recordable[] = []

  // 遍历数组，创建节点并添加到映射中
  for (const item of items) {
    const id = item.id
    const parentId = item[parentField]

    // item._depth = 1
    // item._count = 0
    // item._parent = null
    // item._path = []
    item.children = []

    // 存储节点映射
    idNodeMap[id] = item

    // 如果没有 parentId，则为根节点
    if (!parentId) {
      // item._root = item
      // item._path = [item]
      roots.push(item)
    }
  }

  // 为每个节点设置子节点
  for (const item of items) {
    const parentId = item[parentField]
    const parent = parentId ? idNodeMap[parentId] : null

    if (parent) {
      // item._root = parent._root
      // item._depth = parent._depth + 1

      // item._parent = parent
      // item._path = [...parent._path, item]
      // parent._count += 1
      parent.children.push(item)
    }

    if (callback) {
      callback(item, parent)
    }
  }

  return roots
}

// 深度优先遍历 DFS 按路径
export function DFTraverse(node: Recordable, callback: (node: Recordable) => void) {
  // DFS通常使用栈(stack)的概念 栈是后进先出(LIFO)
  const stack: Recordable[] = [node]
  while (stack.length > 0) {
    // stack.pop() 后进先出 断言非 undefined
    const current = stack.pop()!
    callback(current)
    if (current.children) {
      for (const child of current.children) {
        stack.push(child) // 将子节点推入栈中
      }
    }
  }
}

// 广度优先遍历 BFS 按层级
export function BFTraverse(node: Recordable, callback: (node: Recordable) => void) {
  // BFT通常使用队列(queue)的概念 队列是先进先出(FIFO)
  const queue: Recordable[] = [node]
  while (queue.length > 0) {
    // queue.shift() 先进先出 断言非 undefined
    const current = queue.shift()!
    callback(current)
    if (current.children) {
      for (const child of current.children) {
        queue.push(child) // 添加子节点到队列
      }
    }
  }
}
