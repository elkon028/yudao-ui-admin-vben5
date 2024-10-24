<script setup>
import { onMounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 画布元素盒子 */
  canvasBoxEl: null,
  /** 图片元素 */
  imgEl: null,
  /** 初始化模型加载 */
  netsLoadModel: true,
  /** 模型参数 */
  netsOptions: {
    ssdMobilenetv1: undefined,
    tinyFaceDetector: undefined,
  },
  /** 算法模型 */
  netsType: 'ssdMobilenetv1',
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}/models`

  // 模型参数-ssdMobilenetv1
  await faceapi.nets.ssdMobilenetv1.load(modelsPath)
  state.netsOptions.ssdMobilenetv1 = new faceapi.SsdMobilenetv1Options({
    maxResults: 50, // 0 ~ 100
    minConfidence: 0.5, // 0 ~ 1
  })
  // 模型参数-tinyFaceDetector
  await faceapi.nets.tinyFaceDetector.load(modelsPath)
  state.netsOptions.tinyFaceDetector = new faceapi.TinyFaceDetectorOptions({
    inputSize: 416, // 160 224 320 416 512 608
    scoreThreshold: 0.5, // 0 ~ 1
  })

  // 节点元素
  state.imgEl = document.querySelector('#image')
  state.canvasBoxEl = document.querySelector('#canvas-box')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制 */
async function fnRedraw() {
  if (!state.imgEl || !state.canvasBoxEl) return
  // 匹配出人脸进行提取输出canvas对象
  const detections = await faceapi.detectAllFaces(state.imgEl, state.netsOptions[state.netsType])
  const faceImages = await faceapi.extractFaces(state.imgEl, detections)
  faceImages.forEach((canvasEl) => {
    state.canvasBoxEl.append(canvasEl)
  })
  // 添加虚线
  state.canvasBoxEl.append(document.createElement('HR'))
}

/** 更换图片 */
async function fnChange(e) {
  if (!state.imgEl || !state.canvasBoxEl) return
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const img = await faceapi.bufferToImage(e.target.files[0])
  state.imgEl.src = img.src
  await fnRedraw()
}

// 模型变更
watch(
  () => state.netsType,
  () => {
    fnRedraw()
  },
)

onMounted(() => {
  fnLoadModel().finally(() => fnRedraw())
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout">
      <ElRow :gutter="10">
        <ElCol :span="12">
          <div class="recognition-layout__option">
            <div>
              <label>更换图片：</label>
              <input accept="image/png, image/jpeg" type="file" @change="fnChange($event)" />
            </div>
            <div>
              <label>算法模型：</label>
              <select v-model="state.netsType">
                <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
                <option value="tinyFaceDetector">Tiny Face Detector</option>
              </select>
            </div>
          </div>
        </ElCol>
        <ElCol :span="12">
          <div v-show="!state.netsLoadModel" class="recognition__draw">
            <img id="image" src="/images/cp/cp01.jpg" />
            <h3 class="p-2">提取出的人脸图像：</h3>
            <div id="canvas-box"></div>
          </div>
        </ElCol>
      </ElRow>
    </div>
  </Page>
</template>

<style lang="scss">
@import './style.scss';
</style>
