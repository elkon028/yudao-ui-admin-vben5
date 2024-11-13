<script setup lang="ts">
import {
  IconFa6SolidArrowRightArrowLeft,
  IconFa6SolidCameraRetro,
  IconFa6SolidExpand,
  IconFa6SolidHand,
  IconFa6SolidImages,
  IconFa6SolidMapPin,
  IconFa6SolidMicrophone,
  IconFa6SolidMicrophoneSlash,
  IconFa6SolidVideo,
  IconFa6SolidVideoSlash,
} from '../libs/icons'
import { getElapsedTime } from '../libs/utils'

defineOptions({
  name: 'SfuStatusBar',
})

const { peer = {} } = defineProps<{ peer?: KeyValue }>()

const startTime = Date.now()
const sessionTime = ref('')
const { pause } = useIntervalFn(() => {
  const { hours, minutes, seconds } = getElapsedTime(startTime)
  sessionTime.value = `${hours ? `${hours}h` : ''}${minutes ? `${minutes}m` : ''}${seconds ? `${seconds}s` : ''}`
}, 1000)

onMounted(() => {
  console.log('mounted', peer)
})

onUnmounted(() => {
  pause()
})
</script>
<template>
  <div class="statusbar-container">
    <button>{{ sessionTime }}</button>
    <button>
      <IconFa6SolidMapPin />
    </button>
    <button>
      <IconFa6SolidArrowRightArrowLeft />
    </button>
    <button>
      <IconFa6SolidImages />
    </button>
    <button>
      <IconFa6SolidExpand />
    </button>
    <button>
      <IconFa6SolidCameraRetro />
    </button>
    <button>
      <IconFa6SolidHand :color="peer.peerHand ? 'green' : ''" />
    </button>
    <button>
      <IconFa6SolidMicrophone v-if="peer.peerAudio" />
      <IconFa6SolidMicrophoneSlash v-else color="red" />
    </button>
    <button>
      <IconFa6SolidVideo v-if="peer.peerVideo" />
      <IconFa6SolidVideoSlash v-else color="red" />
    </button>
  </div>
</template>
<style lang="scss" scoped>
.statusbar-container {
  position: absolute;
  top: 0;
  display: flex;
  justify-content: flex-end;
  width: 100%;
  padding: 0 10px;
  background: var(--sfu-navbar-bg);
  opacity: 1;
  transition: all 0.5s ease-in-out;

  > button {
    display: inline;
    padding: 10px;
    font-size: small;
    color: rgb(255 255 255 / 70%);
    text-decoration: none;
    background: transparent;
    border: none;
    border-radius: 10px;
    transition: all 0.3s ease-in-out;

    &:hover {
      color: white;
    }
  }
}
</style>
