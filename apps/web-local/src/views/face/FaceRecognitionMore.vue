<script setup>
import { onMounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 识别图片元素盒子 */
  discernCanvasBoxEl: null,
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
  state.discernCanvasBoxEl = document.querySelector('#canvas-box')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制--目标图 */
async function fnRedrawTarget() {
  const detect = await faceapi
    .detectAllFaces(state.targetImgEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部识别模型
    .withFaceDescriptors()
  if (detect.length === 0) {
    state.faceMatcher = null
    return
  }

  // 原图人脸矩阵结果
  state.faceMatcher = new faceapi.FaceMatcher(detect)

  // 识别图像绘制
  const dims = faceapi.matchDimensions(state.targetCanvasEl, state.targetImgEl)
  const resizedResults = faceapi.resizeResults(detect, dims)
  resizedResults.forEach(({ descriptor, detection }) => {
    const best = state.faceMatcher.findBestMatch(descriptor)
    // 目标原图绘制框
    new faceapi.draw.DrawBox(detection.box, {
      boxColor: '#55b881',
      label: best.label,
    }).draw(state.targetCanvasEl)
  })
}

/** 根据模型参数识别绘制 */
async function fnRedrawDiscern(src) {
  if (!state.faceMatcher) return

  // 节点对象创建-识别项盒子
  const divEl = document.createElement('DIV')
  divEl.className = 'recognition__draw--discern'
  // 节点对象创建-识别图片
  const imgEl = document.createElement('IMG')
  imgEl.id = 'image-discern'
  imgEl.src = src
  divEl.append(imgEl)
  // 节点对象创建-识别图层
  const canvasEl = document.createElement('CANVAS')
  canvasEl.id = 'canvas-discern'
  divEl.append(canvasEl)
  state.discernCanvasBoxEl.append(divEl)
  // 添加虚线
  state.discernCanvasBoxEl.append(document.createElement('HR'))

  // 识别人脸
  const detect = await faceapi
    .detectAllFaces(imgEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部识别模型
    .withFaceDescriptors()
  if (detect.length === 0) return

  // 显示的图层匹配图片尺寸
  const dims = faceapi.matchDimensions(canvasEl, imgEl)
  const resizedResults = faceapi.resizeResults(detect, dims)
  resizedResults.forEach(({ descriptor, detection }) => {
    // 最佳匹配 distance越小越匹配
    const best = state.faceMatcher.findBestMatch(descriptor)
    // 识别图绘制框
    const label = best.toString()
    new faceapi.draw.DrawBox(detection.box, { label }).draw(canvasEl)
  })
}

/** 更换图片 */
async function fnChange(e, keyEl) {
  if (!e.target || e.target.files.length === 0) return
  // 清空识别图区
  state.discernCanvasBoxEl.innerHTML = ''
  if (keyEl === 'target') {
    const img = await faceapi.bufferToImage(e.target.files[0])
    state.targetImgEl.src = img.src
    fnRedrawTarget().then(() => fnRedrawDiscern(state.targetImgEl.src))
  } else {
    for (const file of e.target.files) {
      const img = await faceapi.bufferToImage(file)
      fnRedrawDiscern(img.src)
    }
  }
}

// 模型变更
watch(
  () => state.netsType,
  () => {
    state.discernCanvasBoxEl.innerHTML = ''
    fnRedrawTarget().then(() => fnRedrawDiscern(state.targetImgEl.src))
  },
)

onMounted(() => {
  fnLoadModel()
    .then(() => fnRedrawTarget())
    .then(() => fnRedrawDiscern(state.targetImgEl.src))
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
          <input accept="image/png, image/jpeg" multiple="multiple" type="file" @change="fnChange($event, 'discern')" />
        </div>
        <div>
          <label>算法模型：</label>
          <select v-model="state.netsType">
            <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
            <option value="tinyFaceDetector">Tiny Face Detector</option>
          </select>
        </div>
      </div>

      <div>
        <h3>识别目标图像：</h3>
        <div class="recognition__draw--target">
          <img id="image-target" src="/images/cp/cp04.jpg" />
          <canvas id="canvas-target"></canvas>
        </div>
        <h3>识别匹配图像：</h3>
        <div id="canvas-box"></div>
      </div>
    </div>
  </Page>
</template>
<style lang="scss">
@import './style.scss';
</style>
