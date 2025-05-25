<script lang="ts" setup>
import type { InfraCodegen } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useClipboard } from '@vueuse/core'
import { ElScrollbar, ElTree } from 'element-plus'

import { InfraCodegenApi } from '#/api'

/** 文件树类型 */
interface FileNode {
  key: string
  label: string
  parentKey: string
  code: string
  isLeaf?: boolean
  children?: FileNode[]
}

const message = useMessage()

const expandAll = ref(true)
const treeRef = ref<InstanceType<typeof ElTree>>()

const fileTree = ref<FileNode[]>([])
const fileNodes = reactive<FileNode[]>([])
const activeKey = ref<string>('')

/** 代码地图 */
const codeMap = ref<Map<string, string>>(new Map<string, string>())
const setCodeMap = (key: string, lang: string, code: string) => {
  // 处理可能的缩进问题，特别是对Java文件
  const trimmedCode = code.trimStart()
  // 如果没有缓存则构建
  if (!codeMap.value.has(key)) {
    try {
      const highlightedCode = useHighlight(trimmedCode, lang)
      codeMap.value.set(key, highlightedCode)
    } catch {
      codeMap.value.set(key, trimmedCode)
    }
  }
}

/** 移除 tab pane */
const removePane = async (targetName: any) => {
  const temp: Recordable = { current: null, found: false }

  for (const entry of codeMap.value) {
    const [name] = entry
    if (name === targetName) {
      temp.found = true
      continue
    }

    if (temp.found) {
      temp.current = name
      break
    } else {
      temp.current = name
    }
  }

  if (temp.current) {
    codeMap.value.delete(targetName)
    activeKey.value = temp.current
  }
}

/** 复制代码 */
const copyCode = async () => {
  const { copy } = useClipboard()
  const file = fileNodes.find((item) => item.key === activeKey.value)
  if (file) {
    await copy(file.code)
    message.success('复制成功')
  }
}

/** 文件节点点击事件 */
const handleNodeClick = (node: FileNode) => {
  if (!node.isLeaf) return

  activeKey.value = node.key
  const file = fileNodes.find((item) => {
    return item.key === activeKey.value
  })

  if (!file) return
  const lang = file.key.split('.').pop() || ''
  setCodeMap(activeKey.value, lang, file.code)
}

/** 展开/收起全部 */
const handleExpandAll = () => {
  treeRef.value?.store._getAllNodes().forEach((node) => (node.expanded = expandAll.value))
}

/** 处理文件树 */
const handleFiles = (data: InfraCodegen.CodegenPreview[], callback: (node: FileNode) => void): FileNode[] => {
  const exists: Record<string, boolean> = {}
  const files: FileNode[] = []

  // 处理文件路径
  for (const item of data) {
    const paths = item.filePath.split('/')
    let cursor = 0
    let fullPath = ''
    let isLeaf = false

    while (cursor < paths.length) {
      const path = paths[cursor] || ''
      const oldFullPath = fullPath

      // 处理Java包路径特殊情况
      if (path === 'java' && cursor + 1 < paths.length) {
        fullPath = fullPath ? `${fullPath}/${path}` : path
        cursor++

        // 合并包路径
        let packagePath = ''
        while (cursor < paths.length) {
          const nextPath = paths[cursor] || ''
          if (['controller', 'convert', 'dal', 'dataobject', 'enums', 'mysql', 'service', 'vo'].includes(nextPath)) {
            break
          }
          packagePath = packagePath ? `${packagePath}.${nextPath}` : nextPath
          cursor++
        }

        if (packagePath) {
          const newFullPath = `${fullPath}/${packagePath}`
          if (!exists[newFullPath]) {
            exists[newFullPath] = true
            isLeaf = cursor === paths.length
            const node = {
              key: newFullPath,
              label: packagePath,
              parentKey: oldFullPath || '/',
              code: isLeaf ? item.code : '',
              isLeaf,
            }
            files.push(node)
            isLeaf && callback(node)
          }
          fullPath = newFullPath
        }
        continue
      }

      // 处理普通路径
      fullPath = fullPath ? `${fullPath}/${path}` : path
      if (!exists[fullPath]) {
        exists[fullPath] = true
        isLeaf = cursor === paths.length - 1
        const node = {
          key: fullPath,
          label: path,
          parentKey: oldFullPath || '/',
          code: isLeaf ? item.code : '',
          isLeaf,
        }
        files.push(node)
        isLeaf && callback(node)
      }
      cursor++
    }
  }

  /** 构建树形结构 */
  const buildTree = (parentKey: string): FileNode[] => {
    return files
      .filter((file) => file.parentKey === parentKey)
      .map((file) => ({
        ...file,
        children: buildTree(file.key),
      }))
  }

  return buildTree('/')
}

/** 模态框实例 */
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  fullscreen: true,
  async onOpenChange(isOpen: boolean) {
    if (isOpen) {
      try {
        ModalApi.lock()
        const row = ModalApi.getData<InfraCodegen.CodegenTable>()
        const data = await InfraCodegenApi.previewCodegen(row.id)
        // 构建代码树，并默认选中第一个文件
        fileTree.value = handleFiles(data, (node) => fileNodes.push(node))
        if (data.length > 0) {
          activeKey.value = fileNodes[0]?.key || ''
          const lang = activeKey.value.split('.').pop() || ''
          const code = fileNodes[0]?.code || ''
          setCodeMap(activeKey.value, lang, code)
        }
      } finally {
        ModalApi.unlock()
      }
    } else {
      // 关闭时清除代码视图缓存
      return codeMap.value.clear()
    }
  },
})
</script>

<template>
  <Modal title="代码预览" class="size-[80%]">
    <div class="flex h-full">
      <!-- 文件树 -->
      <el-card class="h-full w-1/3" shadow="never" body-class="flex flex-col">
        <el-switch
          v-model="expandAll"
          class="border-border mb-2 border-b pb-2"
          size="large"
          active-text="展开全部"
          inactive-text="收起全部"
          @change="handleExpandAll" />
        <ElScrollbar>
          <ElTree
            v-if="fileTree.length > 0"
            ref="treeRef"
            :data="fileTree"
            :current-node-key="activeKey"
            node-key="key"
            highlight-current
            default-expand-all
            @node-click="handleNodeClick">
            <template #default="{ node, data }">
              <span :class="{ 'text-red-500': node.isCurrent }">{{ data.label }}</span>
            </template>
          </ElTree>
        </ElScrollbar>
      </el-card>
      <el-divider direction="vertical" class="!h-full" />
      <!-- 代码预览 -->
      <div class="h-full w-2/3">
        <ElTabs v-model="activeKey" type="card" class="tabs-scroll border-content" editable @tab-remove="removePane">
          <ElTabPane v-for="key in codeMap.keys()" :key="key" :label="key.split('/').pop()" :name="key" class="h-full">
            <ElScrollbar class="bg-gray-50 p-4 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
              <code v-html="codeMap.get(activeKey)" class="code-highlight"></code>
            </ElScrollbar>
          </ElTabPane>
          <template #add-icon>
            <el-button link type="primary" @click.stop="copyCode">
              <Icon icon="ep:copy-document" />
              <span>复制代码</span>
            </el-button>
          </template>
        </ElTabs>
      </div>
    </div>
  </Modal>
</template>
