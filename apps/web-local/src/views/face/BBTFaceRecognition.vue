<script setup>
import { onMounted, reactive, watch } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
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
  // 预设样本图，支持本地，网络，beas64
  sampleArr: [
    {
      imgs: [
        `${import.meta.env.BASE_URL}images/zw/face/zw01.png`,
        `${import.meta.env.BASE_URL}images/zw/face/zw02.png`,
        `${import.meta.env.BASE_URL}images/zw/face/zw03.png`,
        `${import.meta.env.BASE_URL}images/zw/face/zw04.png`,
      ],
      name: '张伟',
    },
    {
      imgs: [
        `${import.meta.env.BASE_URL}images/zxx/face/zxx01.png`,
        `${import.meta.env.BASE_URL}images/zxx/face/zxx02.png`,
        `${import.meta.env.BASE_URL}images/zxx/face/zxx03.png`,
        `${import.meta.env.BASE_URL}images/zxx/face/zxx04.png`,
      ],
      name: '曾小贤',
    },
  ],
  /** 目标画布图层元素 */
  targetCanvasEl: null,
  /** 目标图片元素 */
  targetImgEl: null,
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}models`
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

  // 关闭模型加载
  state.netsLoadModel = false
}

// 样本图片数据矩阵，生成人脸匹配对象
async function fnFaceMatcherDesc() {
  const labeledFaceDescriptors = await Promise.all(
    state.sampleArr.map(async (item) => {
      // 临时图片转码数据，将图片对象转数据矩阵对象
      const descriptors = []
      for (const image of item.imgs) {
        const imageEl = await faceapi.fetchImage(image)
        descriptors.push(await faceapi.computeFaceDescriptor(imageEl))
      }
      // 返回图片用户和图片转码数组
      return new faceapi.LabeledFaceDescriptors(item.name, descriptors)
    }),
  )
  // 人脸匹配矩阵数组对象转码结果
  state.faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors)
}

/** 根据模型参数识别绘制 */
async function fnRedraw() {
  const detect = await faceapi
    .detectAllFaces(state.targetImgEl, state.netsOptions[state.netsType])
    // 需引入面部轮廓模型
    .withFaceLandmarks()
    // 需引入面部识别模型
    .withFaceDescriptors()
  if (detect.length === 0) {
    state.faceMatcher = null
    fnFaceMatcherDesc()
    return
  }
  // 识别图像绘制
  const dims = faceapi.matchDimensions(state.targetCanvasEl, state.targetImgEl)
  const resizedResults = faceapi.resizeResults(detect, dims)
  resizedResults.forEach(({ descriptor, detection }) => {
    // 最佳匹配 distance越小越匹配
    const best = state.faceMatcher.findBestMatch(descriptor)
    // 识别图绘制框
    const label = best.toString()
    // 绘制框
    new faceapi.draw.DrawBox(detection.box, {
      boxColor: '#55b881',
      label,
    }).draw(state.targetCanvasEl)
  })
}

/** 更换目标图片 */
async function fnChangeTarget(e) {
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const img = await faceapi.bufferToImage(e.target.files[0])
  state.targetImgEl.src = img.src
  await fnRedraw()
}

/** 新增样本图 */
async function fnChangeSample(e) {
  if (!e.target || e.target.files.length === 0) return
  // 将文件显示为图像并识别
  const sampleItme = {
    imgs: [],
    name: `${Date.now()}`,
  }
  for (const file of e.target.files) {
    const inputEl = await faceapi.bufferToImage(file)
    sampleItme.imgs.push(inputEl.src)
  }
  state.sampleArr.push(sampleItme)

  state.faceMatcher = null
  fnFaceMatcherDesc()
}

// 模型变更
watch(
  () => state.netsType,
  () => {
    fnRedraw()
  },
)

onMounted(() => {
  fnLoadModel()
    .then(() => fnFaceMatcherDesc())
    .then(() => fnRedraw())
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout">
      <div class="recognition-layout__option">
        <div>
          <label>新增样本图多选择：</label>
          <input accept="image/png, image/jpeg" multiple="multiple" type="file" @change="fnChangeSample($event)" />
        </div>
        <div>
          <label>更换匹配图单选择：</label>
          <input accept="image/png, image/jpeg" type="file" @change="fnChangeTarget($event)" />
        </div>
        <div>
          <label>算法模型：</label>
          <select v-model="state.netsType">
            <option value="ssdMobilenetv1">SSD Mobilenet V1</option>
            <option value="tinyFaceDetector">Tiny Face Detector</option>
          </select>
        </div>
        <div style="color: #f44336">
          <label>注意：</label>
          <span>请使用人脸提取得到的图像作为样本进行识别</span>
        </div>
      </div>
      <div v-show="!state.netsLoadModel" class="recognition__draw">
        <ElRow :gutter="10">
          <ElCol :span="12">
            <h3>匹配图：</h3>
            <div class="recognition__draw--target">
              <img id="image-target" src="/images/cp/cp03.jpg" />
              <canvas id="canvas-target"></canvas>
            </div>
          </ElCol>
          <ElCol :span="12">
            <h3>样本库：</h3>
            <div v-for="(item, i) in state.sampleArr" :key="i">
              <span style="color: #55b881" v-text="item.name"></span>
              <div class="draw">
                <img v-for="img in item.imgs" :key="img" :alt="item.name" :src="img" />
              </div>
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

<style scoped>
.draw {
  display: flex;
  flex-flow: row wrap;
}

.draw img {
  max-width: 90px;
  max-height: 90px;
  margin: 10px;
}
</style>
