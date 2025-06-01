import type { VxeTableGridOptions } from '#/adapter/vxe-table'

export const useSQLGridColumns = (): VxeTableGridOptions['columns'] => [
  { title: '序号', type: 'seq', width: 50 },
  { type: 'expand', width: 50, align: 'center', slots: { content: 'expand_content' } },
  { title: '数据源', field: 'Name', minWidth: 70, align: 'center', sortable: true },
  { title: 'SQL', field: 'SQL', minWidth: 300, sortable: true },
  { title: '执行数', field: 'ExecuteCount', minWidth: 100, align: 'center', sortable: true },
  { title: '执行时间', field: 'TotalTime', minWidth: 100, align: 'center', sortable: true },
  { title: '最慢', field: 'MaxTimespan', minWidth: 100, align: 'center', sortable: true },
  { title: '事务执行', field: 'InTransactionCount', minWidth: 100, align: 'center', sortable: true },
  { title: '错误数', field: 'ErrorCount', minWidth: 100, align: 'center', sortable: true },
  { title: '更新行数', field: 'EffectedRowCount', minWidth: 100, align: 'center', sortable: true },
  { title: '读取行数', field: 'FetchRowCount', minWidth: 100, align: 'center', sortable: true },
  { title: '执行中', field: 'RunningCount', minWidth: 100, align: 'center', sortable: true },
  { title: '最大并发', field: 'ConcurrentMax', minWidth: 100, align: 'center', sortable: true },
  // { title: '执行时间分布', field: 'Histogram', minWidth: 120, align: 'center' },
  // { title: '执行+RS时分布', field: 'ExecuteAndResultHoldTimeHistogram', minWidth: 120, align: 'center' },
  // { title: '读取行分布', field: 'FetchRowCountHistogram', minWidth: 120, align: 'center' },
  // { title: '更新行分布', field: 'EffectedRowCountHistogram', minWidth: 120, align: 'center' },
]

export const useWebURIGridColumns = (): VxeTableGridOptions['columns'] => [
  { title: '序号', type: 'seq', width: 50 },
  { type: 'expand', width: 50, align: 'center', slots: { content: 'expand_content' } },
  { title: 'URI', field: 'URI', minWidth: 300, sortable: true },
  { title: '请求次数', field: 'RequestCount', minWidth: 100, align: 'center', sortable: true },
  { title: '请求耗时合计(ms)', field: 'RequestTimeMillis', minWidth: 140, align: 'center', sortable: true },
  { title: '请求最慢(单次)', field: 'RequestTimeMillisMax', minWidth: 120, align: 'center', sortable: true },
  { title: '执行中', field: 'RunningCount', minWidth: 100, align: 'center', sortable: true },
  { title: '最大并发', field: 'ConcurrentMax', minWidth: 100, align: 'center', sortable: true },

  { title: 'Jdbc执行数', field: 'JdbcExecuteCount', minWidth: 100, align: 'center', sortable: true },
  { title: 'Jdbc错误数', field: 'JdbcExecuteErrorCount', minWidth: 100, align: 'center', sortable: true },
  { title: 'Jdbc耗时(ms)', field: 'JdbcExecuteTimeMillis', minWidth: 120, align: 'center', sortable: true },

  { title: '事务提交数', field: 'JdbcCommitCount', minWidth: 100, align: 'center', sortable: true },
  { title: '事务回滚数', field: 'JdbcRollbackCount', minWidth: 100, align: 'center', sortable: true },

  { title: '读取行数', field: 'JdbcFetchRowCount', minWidth: 100, align: 'center', sortable: true },
  { title: '更新行数', field: 'JdbcUpdateCount', minWidth: 100, align: 'center', sortable: true },
]

export const DataSourceDict: Recordable = {
  Identity: { label: 'Identity', desc: '', asterisk: false },
  Name: { label: '名称', desc: '数据源名称', asterisk: true },
  UserName: { label: '用户名', desc: '指定建立连接时使用的用户名', asterisk: true },
  URL: { label: '连接地址', desc: 'JDBC连接字符串', asterisk: true },
  DbType: { label: '数据库类型', desc: '数据库类型', asterisk: true },
  DriverClassName: { label: '驱动类名', desc: 'JDBC驱动的类名', asterisk: true },
  FilterClassNames: { label: 'filter类名', desc: 'filter的类名', asterisk: true },
  TestOnBorrow: { label: '获取连接时检测', desc: '是否在获得连接后检测其可用性', asterisk: true },
  TestWhileIdle: { label: '空闲时检测', desc: '是否在连接空闲一段时间后检测其可用性', asterisk: true },
  TestOnReturn: { label: '连接放回连接池时检测', desc: '是否在连接放回连接池后检测其可用性', asterisk: true },
  InitialSize: { label: '初始化连接大小', desc: '连接池建立时创建的初始化连接数', asterisk: true },
  MinIdle: { label: '最小空闲连接数', desc: '连接池中最小的活跃连接数', asterisk: true },
  MaxActive: { label: '最大连接数', desc: '连接池中最大的活跃连接数', asterisk: true },
  QueryTimeout: { label: '查询超时时间', desc: '查询超时时间', asterisk: true },
  TransactionQueryTimeout: { label: '事务查询超时时间', desc: '事务查询超时时间', asterisk: true },
  LoginTimeout: { label: '登录超时时间', desc: '', asterisk: true },
  ValidConnectionCheckerClassName: { label: '连接有效性检查类名', asterisk: true },
  ExceptionSorterClassName: { label: 'ExceptionSorter类名', desc: '', asterisk: true },
  DefaultAutoCommit: { label: '默认autocommit设置', desc: '', asterisk: true },
  DefaultReadOnly: { label: '默认只读设置', desc: '', asterisk: true },
  DefaultTransactionIsolation: { label: '默认事务隔离', desc: '', asterisk: true },
  MinEvictableIdleTimeMillis: { label: 'MinEvictableIdleTimeMillis', desc: '', asterisk: true },
  MaxEvictableIdleTimeMillis: { label: 'MaxEvictableIdleTimeMillis', desc: '', asterisk: true },
  KeepAlive: { label: 'KeepAlive', desc: '', asterisk: true },
  FailFast: { label: 'FailFast', desc: '', asterisk: true },
  PoolPreparedStatements: { label: 'PoolPreparedStatements', desc: '', asterisk: true },
  MaxPoolPreparedStatementPerConnectionSize: {
    label: 'MaxPoolPreparedStatementPerConnectionSize',
    desc: '',
    asterisk: true,
  },
  MaxWait: { label: 'MaxWait', desc: '', asterisk: true },
  MaxWaitThreadCount: { label: 'MaxWaitThreadCount', desc: '', asterisk: true },
  LogDifferentThread: { label: 'LogDifferentThread', desc: '', asterisk: true },
  UseUnfairLock: { label: 'UseUnfairLock', desc: '', asterisk: true },
  InitGlobalVariants: { label: 'InitGlobalVariants', desc: '', asterisk: true },
  InitVariants: { label: 'InitVariants', desc: '', asterisk: true },

  NotEmptyWaitCount: { label: '累计总次数', desc: '获取连接时累计等待多少次', asterisk: false },
  NotEmptyWaitMillis: { label: '等待总时长', desc: '获取连接时累计等待多长时间', asterisk: false },
  WaitThreadCount: { label: '等待线程数量', desc: '当前等待获取连接的线程数', asterisk: false },

  StartTransactionCount: { label: '事务启动数', desc: '事务开始的个数', asterisk: false },
  TransactionHistogram: {
    label: '事务时间分布',
    desc: '事务运行时间分布，分布区间为[0-1 ms, 1-10 ms, 10-100 ms, 100-1 s, 1-10 s, 10-100 s, >100 s]',
    asterisk: false,
  },

  PoolingCount: { label: '池中连接数', desc: '当前连接池中的数目', asterisk: false },
  PoolingPeak: { label: '池中连接数峰值', desc: '连接池中数目的峰值', asterisk: false },
  PoolingPeakTime: { label: '池中连接数峰值时间', desc: '连接池数目峰值出现的时间', asterisk: false },

  ActiveCount: { label: '活跃连接数', desc: '当前连接池中活跃连接数', asterisk: false },
  ActivePeak: { label: '活跃连接数峰值', desc: '连接池中活跃连接数峰值', asterisk: false },
  ActivePeakTime: { label: '活跃连接数峰值时间', desc: '活跃连接池峰值出现的时间', asterisk: false },

  LogicConnectCount: { label: '逻辑连接打开次数', desc: '产生的逻辑连接建立总数', asterisk: false },
  LogicCloseCount: { label: '逻辑连接关闭次数', desc: '产生的逻辑连接关闭总数', asterisk: false },
  LogicConnectErrorCount: { label: '逻辑连接错误次数', desc: '产生的逻辑连接出错总数', asterisk: false },

  RecycleErrorCount: { label: '逻辑连接回收重用次数', desc: '逻辑连接回收重用次数', asterisk: false },

  PhysicalConnectCount: { label: '物理连接打开次数', desc: '产生的物理连接建立总数', asterisk: false },
  PhysicalCloseCount: { label: '物理关闭数量', desc: '产生的物理关闭总数', asterisk: false },
  PhysicalConnectErrorCount: { label: '物理连接错误次数', desc: '产生的物理连接失败总数', asterisk: false },

  DiscardCount: { label: '校验失败废弃连接数', desc: '校验连接失败丢弃连接次数', asterisk: false },
  ExecuteCount: { label: '执行数', desc: '', asterisk: false },
  ExecuteUpdateCount: { label: '执行查询数', desc: '', asterisk: false },
  ExecuteQueryCount: { label: '执行更新数', desc: '', asterisk: false },
  ExecuteBatchCount: { label: '批量执行数', desc: '', asterisk: false },
  ErrorCount: { label: '错误数', desc: '', asterisk: false },
  CommitCount: { label: '提交数', desc: '事务提交次数', asterisk: false },
  RollbackCount: { label: '回滚数', desc: '事务回滚次数', asterisk: false },

  PreparedStatementOpenCount: { label: '真实PreparedStatement打开次数', desc: '', asterisk: false },
  PreparedStatementClosedCount: { label: '真实PreparedStatement关闭次数', desc: '', asterisk: false },

  PSCacheAccessCount: { label: 'PSCache访问次数', desc: 'PSCache访问次数', asterisk: false },
  PSCacheHitCount: { label: 'PSCache命中次数', desc: 'PSCache命中次数', asterisk: false },
  PSCacheMissCount: { label: 'PSCache不命中次数', desc: 'PSCache不命中次数', asterisk: false },

  ConnectionHoldTimeHistogram: {
    label: '连接持有时间分布',
    desc: '连接持有时间分布，分布区间为[0-1 ms, 1-10 ms, 10-100 ms, 100ms-1s, 1-10 s, 10-100 s, 100-1000 s, >1000 s]',
    asterisk: false,
  },

  ClobOpenCount: { label: 'Clob打开次数', desc: 'Clob打开数', asterisk: false },
  BlobOpenCount: { label: 'Blob打开次数', desc: 'Blob打开数', asterisk: false },
  KeepAliveCheckCount: { label: 'KeepAlive检测次数', desc: 'KeepAlive检测次数', asterisk: false },

  RemoveAbandoned: { label: 'RemoveAbandoned', desc: '', asterisk: false },
}
