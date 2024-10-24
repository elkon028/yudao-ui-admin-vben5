<script lang="ts" setup>
type NotificationType = 'error' | 'info' | 'success' | 'warning'

function info() {
  ElMessage.info('How many roads must a man walk down')
}

function error() {
  ElMessage.error({
    duration: 2500,
    message: 'Once upon a time you dressed so fine',
  })
}

function warning() {
  ElMessage.warning('How many roads must a man walk down')
}
function success() {
  ElMessage.success('Cause you walked hand in hand With another man in my place')
}

function notify(type: NotificationType) {
  ElNotification({
    duration: 2500,
    message: '说点啥呢',
    type,
  })
}
</script>
<template>
  <Page desc="此页用于测试暗黑模式、主题、语言等" title="组件">
    <div class="flex flex-col gap-4 p-4">
      <ElCard>
        <template #header> 标签 </template>
        <ElSpace>
          <ElTag type="primary">Tag 1</ElTag>
          <ElTag type="success">Tag 2</ElTag>
          <ElTag type="info">Tag 3</ElTag>
          <ElTag type="warning">Tag 4</ElTag>
          <ElTag type="danger">Tag 5</ElTag>
        </ElSpace>
      </ElCard>
      <ElCard>
        <template #header> 按钮 </template>
        <ElSpace>
          <ElButton>Default</ElButton>
          <ElButton type="primary"> Primary </ElButton>
          <ElButton type="info"> Info </ElButton>
          <ElButton type="success"> Success </ElButton>
          <ElButton type="warning"> Warning </ElButton>
          <ElButton type="danger"> Error </ElButton>
        </ElSpace>
      </ElCard>
      <ElCard>
        <template #header> Message </template>
        <ElSpace>
          <ElButton type="info" @click="info"> 信息 </ElButton>
          <ElButton type="danger" @click="error"> 错误 </ElButton>
          <ElButton type="warning" @click="warning"> 警告 </ElButton>
          <ElButton type="success" @click="success"> 成功 </ElButton>
        </ElSpace>
      </ElCard>
      <ElCard>
        <template #header> Notification </template>
        <ElSpace>
          <ElButton type="info" @click="notify('info')"> 信息 </ElButton>
          <ElButton type="danger" @click="notify('error')"> 错误 </ElButton>
          <ElButton type="warning" @click="notify('warning')"> 警告 </ElButton>
          <ElButton type="success" @click="notify('success')"> 成功 </ElButton>
        </ElSpace>
      </ElCard>
    </div>
  </Page>
</template>
