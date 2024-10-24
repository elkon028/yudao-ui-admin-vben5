<script setup>
import { onMounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 识别画布图层元素 */
  discernCanvasEl: null,
  /** 识别图片元素 */
  discernImgEl: null,
  /** 目标图片数据匹配对象 */
  faceMatcher: {},
  /** 初始化模型加载 */
  netsLoadModel: true,
  /** 模型参数 */
  netsOptions: {
    ssdMobilenetv1: undefined,
    tinyFaceDetector: undefined,
  },
  /** 算法模型 */
  netsType: 'ssdMobilenetv1',
  /** 目标画布图层元素 */
  targetCanvasEl: null,
  /** 目标图片元素 */
  targetImgEl: null,
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}/models`
  // 面部轮廓模型
  await faceapi.nets.faceLandmark68Net.load(modelsPath)
  // 面部识别模型
  await faceapi.nets.faceRecognitionNet.load(modelsPath)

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
  state.targetImgEl = document.querySelector('#image-target')
  state.targetCanvasEl = document.querySelector('#canvas-target')
  state.discernImgEl = document.querySelector('#image-discern')
  state.discernCanvasEl = document.querySelector('#canvas-discern')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制 */
async function fnRedraw(keyEl) {
  if (!state.faceMatcher && keyEl === 'target') return

  const detect = await faceapi
    .detectAllFaces(state[`${keyEl}ImgEl`], state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部识别模型
    .withFaceDescriptors()
  if (detect.length === 0) {
    state.faceMatcher = null
    return
  }

  // 目标原图 转匹配矩阵作为目标图片数据匹配对象
  if (keyEl === 'target') {
    state.faceMatcher = new faceapi.FaceMatcher(detect)
  }

  // 识别图像绘制
  const dims = faceapi.matchDimensions(state[`${keyEl}CanvasEl`], state[`${keyEl}ImgEl`])
  const resizedResults = faceapi.resizeResults(detect, dims)
  resizedResults.forEach(({ descriptor, detection }) => {
    // 最佳匹配 distance越小越匹配
    const best = state.faceMatcher.findBestMatch(descriptor)
    let options = {
      label: best.toString(),
    }
    // 目标原图
    if (keyEl === 'target') {
      options = {
        boxColor: '#55b881',
        label: best.label,
      }
    }
    // 绘制框
    new faceapi.draw.DrawBox(detection.box, options).draw(state[`${keyEl}CanvasEl`])
  })
}

/** 更换图片 */
async function fnChange(e, keyEl) {
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const img = await faceapi.bufferToImage(e.target.files[0])
  state[`${keyEl}ImgEl`].src = img.src
  if (keyEl === 'target') {
    await fnRedraw('target')
    await fnRedraw('discern')
  } else {
    await fnRedraw('discern')
  }
}

// 模型变更
watch(
  () => state.netsType,
  () => {
    fnRedraw('target').then(() => fnRedraw('discern'))
  },
)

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
          <label>算法模型：</label>
          <select v-model="state.netsType">
            <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
            <option value="tinyFaceDetector">Tiny Face Detector</option>
          </select>
        </div>
      </div>

      <div v-show="!state.netsLoadModel" class="recognition__draw">
        <h3>识别目标图像：</h3>
        <div class="recognition__draw--target">
          <img id="image-target" src="/images/cp/cp03.jpg" />
          <canvas id="canvas-target"></canvas>
        </div>
        <h3>识别匹配图像：</h3>
        <div class="recognition__draw--discern">
          <img id="image-discern" src="/images/cp/cp01.jpg" />
          <canvas id="canvas-discern"></canvas>
        </div>
      </div>
    </div>
  </Page>
</template>
<style lang="scss">
@import './style.scss';
</style>
