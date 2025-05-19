<script setup lang="ts">
import { ref, useSlots } from 'vue'

import { Eye, EyeOff } from '@vben/icons'

import { cn } from '#/utils'

import PasswordStrength from './password-strength.vue'

interface Props {
  class?: any
  /**
   * 是否显示密码强度
   */
  passwordStrength?: boolean
}

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<Props>()

const modelValue = defineModel<string>()

const slots = useSlots()

const show = ref(false)
</script>

<template>
  <div class="relative w-full">
    <el-input v-bind="$attrs" v-model="modelValue" :class="cn(props.class)" :type="show ? 'text' : 'password'">
      <template #suffix>
        <el-link @click.stop="show = !show" :underline="false">
          <Eye v-if="show" class="size-4" />
          <EyeOff v-else class="size-4" />
        </el-link>
      </template>
    </el-input>
    <template v-if="passwordStrength">
      <PasswordStrength :password="modelValue" />
      <p v-if="slots.strengthText" class="text-muted-foreground mt-1.5 text-xs">
        <slot name="strengthText"> </slot>
      </p>
    </template>
  </div>
</template>
