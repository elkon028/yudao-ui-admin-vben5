/**
 * 格式化文件大小为易读格式（B, KB, MB, GB, TB, PB, EB, ZB, YB）
 * @param bytes 文件大小（字节）
 * @param decimals 保留的小数位数（默认2位）
 * @returns 格式化后的字符串
 */
export function formatFileSize(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const base = 1024

  // 计算单位索引（最大到YB）
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(base))
  const index = Math.min(unitIndex, units.length - 1)

  // 计算转换后的大小
  const size = bytes / base ** index

  // 处理小数位（避免显示多余的0）
  const fixedSize = Number.parseFloat(size.toFixed(decimals))

  return `${fixedSize} ${units[index]}`
}
