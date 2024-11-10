<script setup lang="ts">
import { client, presetManager, store } from '../libs'
import {
  IconFa6SolidArrowRightArrowLeft,
  IconFa6SolidArrowRightFromBracket,
  IconFa6SolidCircleStop,
  IconFa6SolidComment,
  IconFa6SolidDesktop,
  IconFa6SolidHand,
  IconFa6SolidMicrophone,
  IconFa6SolidMicrophoneSlash,
  IconFa6SolidVideo,
  IconFa6SolidVideoSlash,
} from '../libs/icons'

defineOptions({
  name: 'SfuToolBar',
})
</script>
<template>
  <div class="toolbar-container">
    <button @click="presetManager.toggleScreenSharing()">
      <IconFa6SolidCircleStop v-if="store.local.useScreen" />
      <IconFa6SolidDesktop v-else />
    </button>
    <button @click="presetManager.toggleAudio()">
      <IconFa6SolidMicrophone v-if="store.local.isAudioAllowed" />
      <IconFa6SolidMicrophoneSlash v-else color="red" />
    </button>
    <button :disabled="store.local.useScreen" @click="presetManager.toggleVideo()">
      <IconFa6SolidVideo v-if="store.local.isVideoAllowed" />
      <IconFa6SolidVideoSlash v-else color="red" />
    </button>
    <button @click="presetManager.toggleCameraMirror()">
      <IconFa6SolidArrowRightArrowLeft />
    </button>
    <button @click="client.updatePeerInfo(store.local.peerName, store.local.peerId, 'hand', true)">
      <IconFa6SolidHand />
    </button>
    <button>
      <IconFa6SolidComment />
    </button>
    <button @click="client.exitRoom()">
      <IconFa6SolidArrowRightFromBracket />
    </button>
  </div>
</template>
<style lang="scss" scoped>
.toolbar-container {
  position: absolute;
  bottom: -100%;
  left: 50%;
  display: flex;
  gap: 10px;
  padding: 10px;
  border-radius: 10px;
  box-shadow: var(--sfu-box-shadow);
  opacity: 0;
  transition: all 0.5s ease-in-out;
  transform: translateX(-50%);

  > button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 35px;
    height: 35px;
    font-size: 1.2rem;
    color: rgb(0 0 0 / 70%);
    background: #fff;
    border-radius: 5px;
    transition: all 0.3s ease-in-out;

    &:hover {
      transform: scale(1.1);
    }
  }
}
</style>
