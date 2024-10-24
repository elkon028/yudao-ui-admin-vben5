/**
 * 格式化字节
 *
 * @export
 * @param {number | string} bytes
 * @param {boolean} [isUnit]
 * @param {number} [decimals]
 * @return {*}  {(number | string)}
 */
export function formatBytes(bytes: number | string, isUnit: boolean = true, decimals: number = 2): number | string {
  bytes = Number(bytes)
  if (Number.isNaN(bytes) || bytes === 0) {
    return isUnit ? '0 B' : 0
  }

  const units = ['B', 'K', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y']
  const dm = Math.max(decimals, 0)
  let unitIndex = 0

  while (bytes >= 1024 && unitIndex < units.length - 1) {
    bytes /= 1024
    unitIndex++
  }

  return isUnit ? `${bytes.toFixed(dm)} ${units[unitIndex]}` : Number.parseFloat(bytes.toFixed(dm))
}
