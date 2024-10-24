<script setup>
import { onMounted, onUnmounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 画布图层元素 */
  canvasEl: null,
  /** 视频媒体参数配置 */
  constraints: {
    audio: false,
    video: {
      /** facingMode 摄像头前后切换 */
      facingMode: 'environment',
      /** frameRate 受限带宽传输时，低帧率可能更适宜 */
      frameRate: {
        ideal: 15,
        max: 30,
        min: 7,
      },
      height: {
        ideal: 480,
        max: 720,
        min: 200,
      },
      /** ideal（应用最理想的） */
      width: {
        ideal: 720,
        max: 1280,
        min: 320,
      },
    },
  },
  /** 检测人脸 多或单 */
  detectFace: 'detectAllFaces',
  /** 面框分值, 面部轮廓, 面部表情, 年龄性别 */
  draws: ['box', 'landmark', 'expression', 'ageGender'],
  /** 初始化模型加载 */
  netsLoadModel: true,
  /** 模型参数 */
  netsOptions: {
    ssdMobilenetv1: undefined,
    tinyFaceDetector: undefined,
  },
  /** 算法模型 */
  netsType: 'ssdMobilenetv1',
  /** 视频流 */
  stream: null,
  /** 绘制定时器 */
  timer: 0,
  /** 视频元素 */
  videoEl: null,
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}/models`
  // 面部轮廓模型
  await faceapi.nets.faceLandmark68Net.load(modelsPath)
  // 面部表情模型
  await faceapi.nets.faceExpressionNet.load(modelsPath)
  // 年龄性别模型
  await faceapi.nets.ageGenderNet.load(modelsPath)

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
  state.videoEl = document.querySelector('#video')
  state.canvasEl = document.querySelector('#canvas-video')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制 */
async function fnRedraw() {
  if (!state.videoEl || !state.canvasEl) return

  // 暂停视频时清除定时
  if (state.videoEl.paused) {
    clearTimeout(state.timer)
    state.timer = 0
    return
  }

  // 识别绘制人脸信息
  const detect = await faceapi[state.detectFace](state.videoEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部表情模型
    .withFaceExpressions()
    // 需引入年龄性别模型
    .withAgeAndGender()

  // 无识别数据时，清除定时重新再次识别
  if (!detect) {
    clearTimeout(state.timer)
    state.timer = 0
    fnRedraw()
    return
  }

  // 匹配元素大小
  const dims = faceapi.matchDimensions(state.canvasEl, state.videoEl, true)
  const result = faceapi.resizeResults(detect, dims)

  // 面框分值
  if (state.draws.includes('box')) {
    faceapi.draw.drawDetections(state.canvasEl, result)
  }
  // 面部轮廓
  if (state.draws.includes('landmark')) {
    // 需引入面部轮廓模型
    faceapi.draw.drawFaceLandmarks(state.canvasEl, result)
  }
  // 面部表情
  if (state.draws.includes('expression')) {
    // 需引入面部表情模型
    faceapi.draw.drawFaceExpressions(state.canvasEl, result, 0.05)
  }
  // 年龄性别
  if (state.draws.includes('ageGender')) {
    // 需引入年龄性别模型模型
    const drawItem = (item) => {
      const { age, gender, genderProbability } = item
      new faceapi.draw.DrawTextField(
        [`${Math.round(age)} Age`, `${gender} (${Math.round(genderProbability)})`],
        item.detection.box.topRight,
      ).draw(state.canvasEl)
    }
    // 多结果
    if (Array.isArray(result)) {
      result.forEach((item) => drawItem(item))
    } else {
      drawItem(result)
    }
  }

  // 定时器句柄
  state.timer = setTimeout(() => fnRedraw(), 0)
}

/** 启动摄像头视频媒体 */
async function fnOpen() {
  if (state.stream !== null) return
  try {
    state.stream = {} // 置为空对象，避免重复点击
    const stream = await navigator.mediaDevices.getUserMedia(state.constraints)
    state.stream = stream
    state.videoEl.srcObject = stream
    state.videoEl.play()
    setTimeout(() => fnRedraw(), 300)
  } catch (error) {
    state.stream = null // 置为空，可点击
    console.error('视频媒体流获取错误', error)
  }
}

/** 结束摄像头视频媒体 */
function fnClose() {
  if (state.stream === null) return
  state.videoEl.pause()
  state.videoEl.srcObject = null
  state.stream.getTracks().forEach((track) => track.stop())
  state.stream = null
  clearTimeout(state.timer)
  state.timer = 0

  setTimeout(() => {
    // 清空画布
    state.canvasEl.getContext('2d').clearRect(0, 0, state.canvasEl.width, state.canvasEl.height)
  }, 500)
}

// 摄像头前后切换 启用时，关闭后重开
watch(
  () => state.constraints.video.facingMode,
  () => {
    if (state.stream === null) {
      fnClose()
    } else {
      fnClose()
      fnOpen()
    }
  },
)

onMounted(() => {
  fnLoadModel()
})

onUnmounted(() => {
  fnClose()
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout flex gap-2">
      <div class="recognition-layout__option flex-1">
        <div>
          <label>摄像头视频媒体：</label>
          <button :disabled="state.stream !== null" @click="fnOpen()">启动</button>
          &nbsp;
          <button @click="fnClose()">结束</button>
        </div>
        <div>
          <label>前置or后置切换：</label>
          <select v-model="state.constraints.video.facingMode">
            <option value="user">前置</option>
            <option value="environment">后置</option>
          </select>
        </div>
        <div>
          <label>面框分值：</label>
          <input v-model="state.draws" type="checkbox" value="box" />
        </div>
        <div>
          <label>面部轮廓：</label>
          <input v-model="state.draws" type="checkbox" value="landmark" />
        </div>
        <div>
          <label>面部表情：</label>
          <input v-model="state.draws" type="checkbox" value="expression" />
        </div>
        <div>
          <label>年龄性别：</label>
          <input v-model="state.draws" type="checkbox" value="ageGender" />
        </div>
        <div>
          <label>算法模型：</label>
          <select v-model="state.netsType">
            <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
            <option value="tinyFaceDetector">Tiny Face Detector</option>
          </select>
        </div>
        <div>
          <label>检测人脸：</label>
          <select v-model="state.detectFace">
            <option value="detectSingleFace">Detect Single Face</option>
            <option value="detectAllFaces">Detect All Faces</option>
          </select>
        </div>
      </div>

      <div v-show="!state.netsLoadModel" class="recognition__draw flex-1">
        <video id="video" muted playsinline poster="/images/720x480.png" src="/videos/test.mp4"></video>
        <canvas id="canvas-video"></canvas>
      </div>
    </div>
  </Page>
</template>

<style lang="scss">
@import './style.scss';
</style>
