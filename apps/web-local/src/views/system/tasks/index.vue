<script setup>
import { tasksApi } from '#/api'
import { IconExternalLink } from '#/icons'

function useFetchData() {
  const tabIndex = ref('pool')
  const loading = ref(false)
  const dataset = ref({})

  const fetchData = async () => {
    loading.value = true
    try {
      const result = await tasksApi.list()
      dataset.value = result
    } finally {
      loading.value = false
    }
  }

  fetchData()

  return { dataset, fetchData, loading, tabIndex }
}

const { dataset, loading, tabIndex } = useFetchData()
</script>
<template>
  <Page grow v-loading="loading">
    <template v-for="(item, host, index) in dataset" :key="index">
      <ElCard class="max-h-full">
        <template #header>
          <div class="flex items-center">
            <div class="flex-1">
              {{ host }}
            </div>
            <div>运行时间：{{ item.stats?.uptime }}秒</div>
            <ElDivider direction="vertical" />
            <div>
              <ElLink :href="item.doc" target="_blank" type="primary"> 文档 <IconExternalLink /> </ElLink>
            </div>
          </div>
        </template>
        <el-tabs v-model="tabIndex" class="h-full">
          <el-tab-pane label="工作池" name="pool">
            <el-descriptions :column="1" border title="Worker pool options">
              <template v-for="(value, key) in item.stats?.pool" :key="key">
                <el-descriptions-item :label="key" label-class-name="w-[200px]">
                  {{ value }}
                </el-descriptions-item>
              </template>
            </el-descriptions>
          </el-tab-pane>
          <el-tab-pane label="Broker" name="broker">
            <el-descriptions :column="2" border title="Broker options">
              <template v-for="(value, key) in item.stats?.broker" :key="key">
                <el-descriptions-item :label="key" label-class-name="w-[200px]">
                  {{ value }}
                </el-descriptions-item>
              </template>
            </el-descriptions>
          </el-tab-pane>
          <el-tab-pane label="列队" name="queues">
            <el-table :data="item.queues" height="260">
              <el-table-column label="名称" prop="name" />
              <el-table-column align="center" label="独占的" prop="exclusive" />
              <el-table-column align="center" label="持久的" prop="durable" />
              <el-table-column align="center" label="Routing key" prop="routing_key" />
              <el-table-column align="center" label="No ACK" prop="no_ack" />
              <el-table-column align="center" label="别名" prop="alias" />
              <el-table-column label="队列参数" prop="queue_arguments" />
              <el-table-column label="绑定参数" prop="binding_arguments" />
              <el-table-column align="center" label="自动删除" prop="auto_delete" />
              <el-table-column align="center" label="操作">
                <template #default>
                  <ElButton type="warning">撤消</ElButton>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="任务" name="tasks">
            <el-descriptions :column="1" border title="已处理的任务">
              <template v-for="(value, key) in item.stats.total" :key="key">
                <el-descriptions-item :label="key" label-class-name="w-[200px]">
                  {{ value }}
                </el-descriptions-item>
              </template>
            </el-descriptions>
            <el-table :data="item.active" class="mt-4" size="small">
              <el-table-column label="活动的任务">
                <el-table-column label="名称" prop="name" />
                <el-table-column align="center" label="UUID" prop="uid" />
                <el-table-column align="center" label="Ack" prop="ack" />
                <el-table-column align="center" label="PID" prop="pid" />
                <el-table-column align="center" label="args" prop="args" />
                <el-table-column label="kwargs" prop="kwargs" />
              </el-table-column>
            </el-table>
            <el-table :data="item.scheduled" class="mt-4" size="small">
              <el-table-column label="订阅的任务">
                <el-table-column label="名称" prop="name" />
                <el-table-column align="center" label="UUID" prop="uid" />
                <el-table-column align="center" label="args" prop="args" />
                <el-table-column label="kwargs" prop="kwargs" />
              </el-table-column>
            </el-table>
            <el-table :data="item.reserved" class="mt-4" size="small">
              <el-table-column label="保留的任务">
                <el-table-column label="名称" prop="name" />
                <el-table-column align="center" label="UUID" prop="uid" />
                <el-table-column align="center" label="args" prop="args" />
                <el-table-column label="kwargs" prop="kwargs" />
              </el-table-column>
            </el-table>
            <el-table :data="item.revoked" class="mt-4" size="small">
              <el-table-column label="已撤销任务">
                <el-table-column label="名称" prop="name" />
                <el-table-column align="center" label="UUID" prop="uid" />
                <el-table-column align="center" label="args" prop="args" />
                <el-table-column label="kwargs" prop="kwargs" />
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="执行" name="limits">
            <el-table :data="item.registered" class="mt-4">
              <el-table-column label="名称">
                <template #default="{ row: name }">
                  {{ name }}
                </template>
              </el-table-column>
              <el-table-column label="Rate limit">
                <template #default>
                  <ElInput />
                </template>
              </el-table-column>
              <el-table-column label="Timeouts">
                <template #default>
                  <ElInput />
                </template>
              </el-table-column>
              <el-table-column label="操作">
                <template #default>
                  <ElButton type="success">执行</ElButton>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="配置" name="config">
            <el-descriptions :column="2" border title="配置信息">
              <template v-for="(value, key) in item.conf" :key="key">
                <el-descriptions-item :label="key" :span="key === 'beat_schedule' ? 2 : 1" label-class-name="w-[200px]">
                  <template v-if="key === 'beat_schedule'">
                    <table>
                      <tbody>
                        <tr>
                          <th>名称</th>
                          <th>任务</th>
                          <th>执行时间</th>
                        </tr>
                        <template v-for="(v, n) in value" :key="v">
                          <tr>
                            <th>{{ n }}</th>
                            <td>{{ v.task }}</td>
                            <td>{{ v.schedule }}</td>
                          </tr>
                        </template>
                      </tbody>
                    </table>
                  </template>
                  <template v-else>
                    {{ value }}
                  </template>
                </el-descriptions-item>
              </template>
            </el-descriptions>
          </el-tab-pane>
          <el-tab-pane label="系统" name="system">
            <el-descriptions :column="2" border title="系统信息">
              <template v-for="(value, key) in item.stats?.rusage" :key="key">
                <el-descriptions-item :label="key" label-class-name="w-[200px]">
                  {{ value }}
                </el-descriptions-item>
              </template>
            </el-descriptions>
          </el-tab-pane>
        </el-tabs>
      </ElCard>
    </template>
  </Page>
</template>
