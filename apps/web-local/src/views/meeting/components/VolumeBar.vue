<script setup lang="ts">
defineOptions({
  name: 'SfuVolumeBar',
})

const props = defineProps({
  volume: {
    type: Number,
    default: 0,
  },
})
</script>
<template>
  <div class="volume-container">
    <div :class="`level${props.volume}`" class="bar"></div>
  </div>
</template>
<style lang="scss" scoped>
.volume-container {
  position: absolute;
  top: 0;
  right: 2px;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 10px;
  pointer-events: none;

  > .bar {
    width: 6px;
    background: rgba(yellow, 0.65);
    border-radius: 6px;
    transition-duration: 0.25s;
    transition-property: height background-color;

    &.level0 {
      height: 0;
      background-color: rgba(yellow, 0.65);
    }

    &.level1 {
      height: 10%;
      background-color: rgba(yellow, 0.65);
    }

    &.level2 {
      height: 20%;
      background-color: rgba(yellow, 0.65);
    }

    &.level3 {
      height: 30%;
      background-color: rgba(yellow, 0.65);
    }

    &.level4 {
      height: 40%;
      background-color: rgba(orange, 0.65);
    }

    &.level5 {
      height: 50%;
      background-color: rgba(orange, 0.65);
    }

    &.level6 {
      height: 60%;
      background-color: rgba(red, 0.65);
    }

    &.level7 {
      height: 70%;
      background-color: rgba(red, 0.65);
    }

    &.level8 {
      height: 80%;
      background-color: rgba(#000, 0.65);
    }

    &.level9 {
      height: 90%;
      background-color: rgba(#000, 0.65);
    }

    &.level10 {
      height: 100%;
      background-color: rgba(#000, 0.65);
    }
  }
}
</style>
