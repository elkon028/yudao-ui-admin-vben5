<script setup>
import { onMounted, reactive } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 识别数据矩阵 */
  discernDesc: [],
  /** 识别图片元素 */
  discernImgEl: null,
  /** 目标图与识别图的差值，越小越匹配 */
  distance: 0,
  /** 初始化模型加载 */
  netsLoadModel: true,
  /** 目标数据矩阵 */
  targetDesc: [],
  /** 目标图片元素 */
  targetImgEl: null,
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}/models`
  // 面部识别模型
  await faceapi.nets.faceRecognitionNet.load(modelsPath)

  // 节点元素
  state.targetImgEl = document.querySelector('#image-target')
  state.discernImgEl = document.querySelector('#image-discern')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制 */
async function fnRedraw(keyEl) {
  // 图片数据矩阵
  if (keyEl === 'target') {
    state.targetDesc = await faceapi.computeFaceDescriptor(state.targetImgEl)
  }
  if (keyEl === 'discern') {
    state.discernDesc = await faceapi.computeFaceDescriptor(state.discernImgEl)
  }
  if (state.targetDesc.length > 0 && state.discernDesc.length > 0) {
    // 对比图片误差值，越小越精确
    state.distance = faceapi.euclideanDistance(state.targetDesc, state.discernDesc).toFixed(2)
  }
}

/** 更换图片 */
async function fnChange(e, keyEl) {
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const img = await faceapi.bufferToImage(e.target.files[0])
  state[`${keyEl}ImgEl`].src = img.src
  await fnRedraw(keyEl)
}

onMounted(() => {
  fnLoadModel()
    .then(() => fnRedraw('target'))
    .then(() => fnRedraw('discern'))
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout">
      <div class="recognition-layout__option">
        <div>
          <label>更换目标图：</label>
          <input accept="image/png, image/jpeg" type="file" @change="fnChange($event, 'target')" />
        </div>
        <div>
          <label>更换匹配图：</label>
          <input accept="image/png, image/jpeg" type="file" @change="fnChange($event, 'discern')" />
        </div>
        <div>
          <label>偏差值（越小越精确）：</label>
          <strong style="color: #55b881" v-text="state.distance"></strong>
        </div>
      </div>
      <div v-show="!state.netsLoadModel" class="recognition__draw">
        <ElRow :gutter="10">
          <ElCol :span="12">
            <h3>识别目标图像：</h3>
            <div class="recognition__draw--target">
              <img id="image-target" src="/images/zxx/zxx02.jpg" />
            </div>
          </ElCol>
          <ElCol :span="12">
            <h3>识别匹配图像：</h3>
            <div class="recognition__draw--discern">
              <img id="image-discern" src="/images/zxx/zxx04.jpg" />
            </div>
          </ElCol>
        </ElRow>
      </div>
    </div>
  </Page>
</template>

<style lang="scss">
@import './style.scss';
</style>
