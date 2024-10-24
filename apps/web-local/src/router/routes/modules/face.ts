import type { RouteRecordRaw } from 'vue-router'

import { BasicLayout } from '#/layouts'

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 998,
      title: '人脸识别',
    },
    name: 'Face',
    path: '/face',
    children: [
      {
        path: '/face-landmark-detection',
        name: 'FaceLandmarkDetection',
        meta: { title: '脸标志检测' },
        component: () => import('#/views/face/FaceLandmarkDetection.vue'),
      },
      {
        path: '/face-expression-recognition',
        name: 'FaceExpressionRecognition',
        meta: { title: '人脸表情识别' },
        component: () => import('#/views/face/FaceExpressionRecognition.vue'),
      },
      {
        path: '/age-gender-recognition',
        name: 'AgeAndGenderRecognition',
        meta: { title: '年龄和性别识别' },
        component: () => import('#/views/face/AgeAndGenderRecognition.vue'),
      },
      {
        path: '/face-extraction',
        name: 'FaceExtraction',
        meta: { title: '人脸提取' },
        component: () => import('#/views/face/FaceExtraction.vue'),
      },
      {
        path: '/face-recognition',
        name: 'FaceRecognition',
        meta: { title: '人脸识别' },
        component: () => import('#/views/face/FaceRecognition.vue'),
      },
      {
        path: '/face-recognition-more',
        name: 'FaceRecognitionMore',
        meta: { title: '人脸识别多图处理' },
        component: () => import('#/views/face/FaceRecognitionMore.vue'),
      },
      {
        path: '/bbt-face-recognition',
        name: 'BBTFaceRecognition',
        meta: { title: 'BBT人脸识别' },
        component: () => import('#/views/face/BBTFaceRecognition.vue'),
      },
      {
        path: '/bbt-face-similarity',
        name: 'BBTFaceSimilarity',
        meta: { title: 'BBT图片相似度' },
        component: () => import('#/views/face/BBTFaceSimilarity.vue'),
      },
      {
        path: '/bbt-face-similarity-more',
        name: 'BBTFaceSimilarityMore',
        meta: { title: 'BBT图片相似度多查找' },
        component: () => import('#/views/face/BBTFaceSimilarityMore.vue'),
      },
      {
        path: '/video-face-detector',
        name: 'VideoFaceDetector',
        meta: { title: 'Video人脸跟踪' },
        component: () => import('#/views/face/VideoFaceDetector.vue'),
      },
      {
        path: '/video-face-recognition',
        name: 'VideoFaceRecognition',
        meta: { title: 'Video人脸识别' },
        component: () => import('#/views/face/VideoFaceRecognition.vue'),
      },
      {
        path: '/webrtc-face-detector',
        name: 'WebRTCFaceDetector',
        meta: { title: 'WebRTC人脸跟踪' },
        component: () => import('#/views/face/WebRTCFaceDetector.vue'),
      },
      {
        path: '/webrtc-face-recognition',
        name: 'WebRTCFaceRecognition',
        meta: { title: 'WebRTC人脸识别' },
        component: () => import('#/views/face/WebRTCFaceRecognition.vue'),
      },
      {
        path: '/webrtc-media-stream',
        name: 'WebRTCMediaStream',
        meta: { title: 'WebRTC媒体流基础' },
        component: () => import('#/views/face/WebRTCMediaStream.vue'),
      },
    ],
  },
]

export default routes
