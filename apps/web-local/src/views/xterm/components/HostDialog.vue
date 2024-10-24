<script setup lang="ts">
const show = defineModel<boolean>()

const host = ref<SSHConnectType>({
  authType: 'password',
  privatekey: undefined,
  passphrase: '',
})
</script>

<template>
  <ElDialog v-model="show" draggable title="添加/编辑主机" width="420">
    <ElForm :model="host" label-width="80px">
      <ElFormItem label="别名" prop="alias">
        <ElInput v-model="host.alias" clearable maxlength="18" placeholder="主机别名" />
      </ElFormItem>
      <ElFormItem label="地址" prop="hostname" required>
        <ElInput v-model="host.hostname" clearable maxlength="18" placeholder="目标主机地址" />
      </ElFormItem>
      <ElFormItem label="端口" prop="port" required>
        <ElInput v-model="host.port" clearable maxlength="6" placeholder="目标主机端口" />
      </ElFormItem>
      <ElFormItem label="用户" prop="username" required>
        <ElInput v-model="host.username" clearable maxlength="20" placeholder="用户名" />
      </ElFormItem>
      <ElFormItem label="认证方式" prop="authType" required>
        <ElRadioGroup v-model="host.authType">
          <ElRadio value="password">密码认证</ElRadio>
          <ElRadio value="key">私匙认证</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <template v-if="host.authType === 'password'">
        <ElFormItem label="密码" prop="password" required>
          <ElInput v-model="host.password" clearable maxlength="20" placeholder="密码" type="password" />
        </ElFormItem>
      </template>
      <template v-else>
        <ElFormItem label="私匙" prop="privatekey" required>
          <ElInput v-model="host.privatekey" clearable maxlength="16384" placeholder="私匙内容" type="textarea" />
        </ElFormItem>
        <ElFormItem label="私匙密码" prop="passphrase">
          <ElInput v-model="host.passphrase" clearable maxlength="20" placeholder="私匙密码" type="password" />
        </ElFormItem>
      </template>
      <ElFormItem>
        <ElButton type="primary"> 添加主机 </ElButton>
      </ElFormItem>
    </ElForm>
  </ElDialog>
</template>
