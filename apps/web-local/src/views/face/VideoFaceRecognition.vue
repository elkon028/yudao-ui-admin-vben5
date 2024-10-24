<script setup>
import { onMounted, onUnmounted, reactive } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 识别画布图层元素 */
  discernCanvasEl: null,
  /** 识别视频元素 */
  discernVideoEl: null,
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
  /** 绘制定时器 */
  timer: 0,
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
  state.discernVideoEl = document.querySelector('#video')
  state.discernCanvasEl = document.querySelector('#canvas-video')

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
async function fnRedrawDiscern() {
  if (!state.faceMatcher) return

  // 暂停视频时清除定时
  if (state.discernVideoEl.paused) {
    clearTimeout(state.timer)
    state.timer = 0
    return
  }

  // 识别绘制人脸信息
  const detect = await faceapi
    .detectAllFaces(state.discernVideoEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部识别模型
    .withFaceDescriptors()

  // 无识别数据时，清除定时重新再次识别
  if (!detect) {
    clearTimeout(state.timer)
    state.timer = 0
    fnRedrawDiscern()
    return
  }

  // 匹配元素大小
  const dims = faceapi.matchDimensions(state.discernCanvasEl, state.discernVideoEl, true)
  const result = faceapi.resizeResults(detect, dims)
  result.forEach(({ descriptor, detection }) => {
    // 最佳匹配 distance越小越匹配
    const best = state.faceMatcher.findBestMatch(descriptor)
    // 识别图绘制框
    const label = best.toString()
    new faceapi.draw.DrawBox(detection.box, { label }).draw(state.discernCanvasEl)
  })

  // 定时器句柄
  state.timer = setTimeout(() => fnRedrawDiscern(), 0)
}

/**
 * 视频暂停播放
 *
 * 播放视频，开始识别绘制
 *
 * 暂停视频，不清除画布
 */
function fnVidelPaused() {
  if (state.discernVideoEl.paused) {
    state.discernVideoEl.play()
    setTimeout(() => fnRedrawDiscern(), 300)
  } else {
    state.discernVideoEl.pause()
  }
}

/** 更换图片 */
async function fnChangeTarget(e) {
  if (!state.targetImgEl || !state.targetCanvasEl) return
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const img = await faceapi.bufferToImage(e.target.files[0])
  state.targetImgEl.src = img.src
  fnRedrawTarget()
}

/** 更换视频 */
function fnChangeDiscern(e) {
  if (!state.discernVideoEl || !state.discernCanvasEl) return
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为视频并识别
  state.discernVideoEl.pause()
  state.discernVideoEl.src = URL.createObjectURL(e.target.files[0])
  clearTimeout(state.timer)
  state.timer = 0

  setTimeout(() => {
    // 清空画布
    state.discernCanvasEl.getContext('2d').clearRect(0, 0, state.discernCanvasEl.width, state.discernCanvasEl.height)
  }, 300)
}

onMounted(() => {
  fnLoadModel().then(() => fnRedrawTarget())
})

onUnmounted(() => {
  clearTimeout(state.timer)
  state.timer = 0
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout">
      <div class="recognition-layout__option mr-2">
        <div>
          <label>更换目标图片：</label>
          <input accept="image/png, image/jpeg" type="file" @change="fnChangeTarget($event)" />
        </div>
        <div>
          <label>更换识别视频：</label>
          <input accept="video/mp4, video/ogg, video/webm" type="file" @change="fnChangeDiscern($event)" />
        </div>
        <div>
          <label>视频媒体：</label>
          <button @click="fnVidelPaused()">播放/暂停</button>
        </div>
        <div>
          <label>算法模型：</label>
          <select v-model="state.netsType">
            <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
            <option value="tinyFaceDetector">Tiny Face Detector</option>
          </select>
        </div>
      </div>

      <div v-show="!state.netsLoadModel" class="recognition__draw flex gap-2">
        <div class="flex-1">
          <h3>识别目标图像：</h3>
          <div class="recognition__draw--target">
            <img id="image-target" src="/images/cp/cp01.jpg" />
            <canvas id="canvas-target"></canvas>
          </div>
        </div>
        <div class="flex-1">
          <h3>识别匹配视频：</h3>
          <div class="recognition__draw--discern">
            <video id="video" muted playsinline poster="/images/720x480.png" src="/videos/test.mp4"></video>
            <canvas id="canvas-video"></canvas>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>

<style lang="scss">
@import './style.scss';
</style>
