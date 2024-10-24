<script setup>
import { onMounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  /** 画布图层元素 */
  canvasEl: null,
  /** box面框分值, landmark面部轮廓, ageGender年龄性别 */
  draws: ['box', 'ageGender'],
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
  // 面部轮廓模型
  await faceapi.nets.faceLandmark68Net.load(modelsPath)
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
  state.imgEl = document.querySelector('#image')
  state.canvasEl = document.querySelector('#canvas')

  // 关闭模型加载
  state.netsLoadModel = false
}

/** 根据模型参数识别绘制 */
async function fnRedraw() {
  if (!state.imgEl || !state.canvasEl) return
  const detect = await faceapi
    .detectAllFaces(state.imgEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入年龄性别模型
    .withAgeAndGender()

  // 匹配元素大小
  const dims = faceapi.matchDimensions(state.canvasEl, state.imgEl, false)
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
  // 年龄性别
  if (state.draws.includes('ageGender')) {
    // 需引入年龄性别模型模型
    result.forEach((item) => {
      const { age, gender, genderProbability } = item
      new faceapi.draw.DrawTextField(
        [`${Math.round(age)} Age`, `${gender} (${Math.round(genderProbability)})`],
        item.detection.box.bottomLeft,
      ).draw(state.canvasEl)
    })
  }
}

/** 更换图片 */
async function fnChange(e) {
  if (!state.imgEl || !state.canvasEl) return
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

// 面框变更
watch(
  () => state.draws,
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
              <label>面框分值：</label>
              <input v-model="state.draws" type="checkbox" value="box" />
            </div>
            <div>
              <label>面部轮廓：</label>
              <input v-model="state.draws" type="checkbox" value="landmark" />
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
          </div>
        </ElCol>
        <ElCol :span="12">
          <div v-show="!state.netsLoadModel" class="recognition__draw">
            <img id="image" src="/images/cp/cp01.jpg" />
            <canvas id="canvas"></canvas>
          </div>
        </ElCol>
      </ElRow>
    </div>
  </Page>
</template>

<style lang="scss">
@import './style.scss';
</style>
