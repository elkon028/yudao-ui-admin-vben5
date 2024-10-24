<script lang="ts" setup>
import Page from '#/components/Page/index.vue'

import { arcoColors, generatorColorVariables, TinyColor, vbenColors } from './colors'

const { copy } = useClipboard()

const isDark = ref<boolean>(false)
const colorType = ref<string>('hex')
const colorsValue = computed(() => {
  return arcoColors.map((group) => {
    group.colors = group.colors.map((item) => {
      const source = isDark.value ? item.dark : item.light
      if (colorType.value === 'hex') {
        item.color = new TinyColor(source).toHexString().toUpperCase()
      } else if (colorType.value === 'rgb') {
        item.color = source
      } else {
        item.color = new TinyColor(source).toHslString()
      }
      return item
    })
    return group
  })
})

const vbenColorsValue = computed(() => {
  return vbenColors.map((item) => {
    const source = isDark.value ? item.dark : item.light
    if (colorType.value === 'hex') {
      item.color = new TinyColor(source).toHexString().toUpperCase()
    } else if (colorType.value === 'rgb') {
      item.color = source
    } else {
      item.color = new TinyColor(source).toHslString()
    }
    return item
  })
})

async function onCopy(text: string) {
  await copy(text)
  ElMessage.success({
    message: `已复制(${text})`,
  })
}
const theme = {
  colorDestructive: 'rgb(255, 56, 96)',
  colorPrimary: 'rgb(0, 107, 230)',
  colorSuccess: 'rgb(87, 209, 136)',
  colorWarning: 'rgb(239, 189, 72)',
}
const colorVariables = generatorColorVariables([
  { color: theme.colorPrimary, name: 'primary' },
  { color: theme.colorWarning, name: 'warning' },
  { color: theme.colorSuccess, name: 'success' },
  { color: theme.colorDestructive, name: 'danger' },
  { color: 'rgb(50, 51, 52)', name: 'text' },
])
console.log(colorVariables)
const vbenCommonColorsValue = computed(() => {
  return colorVariables.map((group) => {
    group.colors = group.colors.map((item: KeyValue) => {
      const source = isDark.value ? item.dark : item.light
      if (colorType.value === 'hex') {
        item.color = new TinyColor(source).toHexString().toUpperCase()
      } else if (colorType.value === 'rgb') {
        item.color = source
      } else {
        item.color = new TinyColor(source).toHslString()
      }
      return item
    })
    return group
  })
})
</script>

<template>
  <Page title="简介">
    <template #desc>
      <div>
        组件库内置了一套基于动态梯度的色彩算法，并且在亮色的色彩算法基础上，经过反转和微调，得到了一套暗黑模式下的色彩算法。
      </div>
      <div>
        色板中包含了 13 个常见的颜色，每个颜色分为 10 个梯度。
        <b>6 号</b>色作为色板中的主色。
      </div>
    </template>
    <div class="p-4">
      <ElAffix :offset="100" target=".page-layout">
        <ElSpace>
          <ElRadioGroup v-model="isDark" type="button">
            <ElRadioButton :value="false">亮色</ElRadioButton>
            <ElRadioButton :value="true">暗黑</ElRadioButton>
          </ElRadioGroup>
          <ElRadioGroup v-model="colorType" type="button">
            <ElRadioButton value="hex">HEX</ElRadioButton>
            <ElRadioButton value="rgb">RGB</ElRadioButton>
            <ElRadioButton value="hsl">HSL</ElRadioButton>
          </ElRadioGroup>
        </ElSpace>
      </ElAffix>
    </div>
    <div class="grid grid-cols-4 gap-8 p-4">
      <template v-for="group in colorsValue" :key="group.name">
        <div>
          <div class="p-3 text-center text-base font-bold">
            {{ group.title }}
          </div>
          <div>
            <template v-for="(item, idx) in group.colors" :key="item.name">
              <div
                :style="{
                  background: item.color,
                  color: idx > 5 ? (isDark ? '#000' : '#fff') : isDark ? '#fff' : '#000',
                }"
                class="ease-in-out-300 flex place-content-between items-center">
                <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.name)">
                  {{ item.name }}
                </div>
                <span v-if="idx === 5">主色</span>
                <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.color)">
                  {{ item.color }}
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
      <div class="col-span-4"></div>
      <template v-for="group in vbenCommonColorsValue" :key="group.name">
        <div>
          <div class="p-3 text-center text-base font-bold">
            {{ group.title }}
          </div>
          <div>
            <template v-for="(item, idx) in group.colors" :key="item.name">
              <div
                :style="{
                  background: item.color,
                  color: idx > 5 ? (isDark ? '#000' : '#fff') : isDark ? '#fff' : '#000',
                }"
                class="ease-in-out-300 flex place-content-between items-center">
                <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.name)">
                  {{ item.name }}
                </div>
                <span v-if="idx === 5">主色</span>
                <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.color)">
                  {{ item.color }}
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
      <div class="col-span-4"></div>
      <div>
        <div class="p-3 text-center text-base font-bold">vben</div>
        <div>
          <template v-for="(item, idx) in vbenColorsValue" :key="item.name">
            <div
              :style="{
                background: item.color,
                color: idx > 5 ? (isDark ? '#000' : '#fff') : isDark ? '#fff' : '#000',
              }"
              class="ease-in-out-300 flex place-content-between items-center">
              <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.name)">
                {{ item.name }}
              </div>
              <span v-if="idx === 5">主色</span>
              <div class="ease-in-out-300 cursor-pointer p-4 hover:scale-125" @click="onCopy(item.color)">
                {{ item.color }}
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Page>
</template>
