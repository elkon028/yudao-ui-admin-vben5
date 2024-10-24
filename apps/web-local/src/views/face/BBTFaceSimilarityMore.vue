<script setup>
import { onMounted, reactive } from 'vue'

import * as faceapi from '@vladmandic/face-api'

/** 属性状态 */
const state = reactive({
  // 匹配图，支持本地，网络，beas64
  detArr: [
    `${import.meta.env.BASE_URL}images/zw/zw02.jpg`,
    `${import.meta.env.BASE_URL}images/zw/zw04.jpg`,
    `${import.meta.env.BASE_URL}images/zxx/zxx02.jpg`,
    `${import.meta.env.BASE_URL}images/zxx/zxx04.jpg`,
  ],
  // 人脸匹配矩阵数组对象转码结果
  faceMatcher: null,
  /** 初始化模型加载 */
  netsLoadModel: true,
  // 匹配结果
  resultArr: [],
  // 预设样本图，支持本地，网络，beas64
  sampleArr: [
    {
      imgs: [
        `${import.meta.env.BASE_URL}images/zw/zw01.jpg`,
        `${import.meta.env.BASE_URL}images/zw/zw02.jpg`,
        `${import.meta.env.BASE_URL}images/zw/zw03.jpg`,
        `${import.meta.env.BASE_URL}images/zw/zw04.jpg`,
      ],
      name: '张伟',
    },
    {
      imgs: [
        `${import.meta.env.BASE_URL}images/zxx/zxx01.jpg`,
        `${import.meta.env.BASE_URL}images/zxx/zxx02.jpg`,
        `${import.meta.env.BASE_URL}images/zxx/zxx03.jpg`,
        `${import.meta.env.BASE_URL}images/zxx/zxx04.jpg`,
      ],
      name: '曾小贤',
    },
  ],
})

/** 初始化模型加载 */
async function fnLoadModel() {
  // 模型文件访问路径
  const modelsPath = `${import.meta.env.BASE_URL}/models`
  // 面部识别模型
  await faceapi.nets.faceRecognitionNet.load(modelsPath)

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
  // 清空结果
  state.resultArr = []
  for (const img of state.detArr) {
    const milliseconds = Date.now()
    // 将图片转为图片元素对象
    const imageEl = await faceapi.fetchImage(img)
    // 将图片对象转数据矩阵对象，进行匹配
    const desc = await faceapi.computeFaceDescriptor(imageEl)
    const best = await state.faceMatcher.findBestMatch(desc)
    const ms = Date.now() - milliseconds
    // 结果
    state.resultArr.push({
      fps: Math.round(1000 / ms),
      imgUrl: imageEl.src,
      result: best.toString(),
      time: `${ms} ms`,
    })
  }
}

/** 更换匹配图 */
async function fnChangeDet(e) {
  if (!e.target || e.target.files.length === 0) return
  state.detArr = []
  // 将文件显示为图像并识别
  for (const file of e.target.files) {
    const inputEl = await faceapi.bufferToImage(file)
    state.detArr.push(inputEl.src)
  }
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
  await fnFaceMatcherDesc()
}

onMounted(() => {
  fnLoadModel()
    .then(() => fnFaceMatcherDesc())
    .then(() => fnRedraw())
})
</script>

<template>
  <Page v-loading="state.netsLoadModel">
    <div class="recognition-layout" style="display: flex; justify-content: space-between">
      <div class="recognition-layout__option" style="flex-basis: 60%">
        <div>
          <label>新增样本图多选择：</label>
          <input accept="image/png, image/jpeg" multiple="multiple" type="file" @change="fnChangeSample($event)" />
        </div>
        <div>
          <label>更换匹配图多选择：</label>
          <input accept="image/png, image/jpeg" multiple="multiple" type="file" @change="fnChangeDet($event)" />
        </div>
        <h3>识别匹配图像：</h3>
        <div class="draw">
          <img v-for="(det, i) in state.detArr" :key="i" :src="det" alt="det" />
        </div>
        <h3>样本库：</h3>
        <template v-for="item in state.sampleArr" :key="item.name">
          <span style="color: #55b881" v-text="item.name"></span>
          <div class="draw">
            <img v-for="img in item.imgs" :key="img" :alt="item.name" :src="img" />
          </div>
        </template>
      </div>
      <div v-show="!state.netsLoadModel" class="recognition__draw" style="flex-basis: 38%">
        <h3>识别结果（误差值越小越准确）：</h3>
        <div v-for="(res, i) in state.resultArr" :key="i" class="draw result">
          <img :alt="res.result" :src="res.imgUrl" />
          <div class="info">
            <span>结果: {{ res.result }}</span>
            <span>时间: {{ res.time }}</span>
            <span>FPS: {{ res.fps }}</span>
          </div>
        </div>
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
  margin-bottom: 20px;
}

.draw img {
  width: 90px;
  height: 90px;
  margin: 10px;
}

.draw.result {
  display: flex;
  flex-direction: row;
  margin: unset;
}

.draw.result .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
