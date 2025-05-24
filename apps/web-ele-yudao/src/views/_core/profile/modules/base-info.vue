<script setup lang="ts">
import type { SystemUserProfile } from '#/api'

import { watch } from 'vue'

import { $t } from '@vben/locales'

import { ElMessage } from 'element-plus'

import { useVbenForm, z } from '#/adapter/form'
import { SystemUserProfileApi } from '#/api'
import { DICT_TYPE, getDictOptions } from '#/utils'

const props = defineProps<{
  profile?: SystemUserProfile.UserProfileRespVO
}>()
const emit = defineEmits<{
  (e: 'success'): void
}>()

const [Form, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 70,
    componentProps: {
      clearable: true,
    },
  },
  schema: [
    {
      label: '用户昵称',
      fieldName: 'nickname',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入用户昵称',
      },
      rules: 'required',
    },
    {
      label: '用户手机',
      fieldName: 'mobile',
      component: 'Input',
      componentProps: {
        maxlength: 11,
        showWordLimit: true,
        placeholder: '请输入用户手机',
      },
      rules: z.string(),
    },
    {
      label: '用户邮箱',
      fieldName: 'email',
      component: 'Input',
      componentProps: {
        maxlength: 50,
        showWordLimit: true,
        placeholder: '请输入用户邮箱',
      },
      rules: z.string().email('请输入正确的邮箱'),
    },
    {
      label: '用户性别',
      fieldName: 'sex',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_USER_SEX, 'number'),
      },
      rules: z.number().default(0),
    },
  ],
  resetButtonOptions: { show: false },
  submitButtonOptions: { content: '更新信息' },
  handleSubmit,
})

async function handleSubmit(values: Recordable<any>) {
  try {
    formApi.setLoading(true)
    // 提交表单
    await SystemUserProfileApi.updateUserProfile(values as SystemUserProfile.UpdateProfileReqVO)
    // 关闭并提示
    emit('success')
    ElMessage.success($t('ui.actionMessage.operationSuccess'))
  } catch (error) {
    console.error(error)
  } finally {
    formApi.setLoading(false)
  }
}

/** 监听 profile 变化 */
watch(
  () => props.profile,
  (newProfile) => {
    if (newProfile) {
      formApi.setValues(newProfile)
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="mt-4 md:w-full lg:w-1/2">
    <Form />
  </div>
</template>
