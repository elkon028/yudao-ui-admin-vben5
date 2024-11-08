import dayjs from 'dayjs'

export const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
export const DATE_FORMAT = 'YYYY-MM-DD'

export function formatTime(date?: dayjs.ConfigType, format = DATE_FORMAT): string {
  return dayjs(date).format(format)
}

export function getElapsedTime(startTime: number): { hours: number; minutes: number; seconds: number } {
  const now = Date.now() // 获取当前时间的毫秒数
  const elapsedMilliseconds = now - startTime // 计算已经过去的毫秒数

  // 将毫秒转换为秒，然后分别计算小时、分钟和剩余的秒
  const elapsedSeconds = Math.floor(elapsedMilliseconds / 1000)
  const hours = Math.floor(elapsedSeconds / 3600)
  const minutes = Math.floor((elapsedSeconds % 3600) / 60)
  const seconds = elapsedSeconds % 60

  return { hours, minutes, seconds }
}

export function addUnit(num: number | string, unit: string = 'px') {
  return Number.isNaN(Number(num)) ? `${num}` : `${num}${unit}`
}

export async function sound(name: string, isSoundEnabled = true, force = false) {
  if (!isSoundEnabled && !force) return
  const sound = `/meeting/sounds/${name}.wav`
  const audio = new Audio(sound)
  try {
    audio.volume = 0.5
    await audio.play()
  } catch {
    return false
  }
}

export function isImageURL(url: string) {
  return url.match(/\.(jpeg|jpg|gif|png|tiff|bmp)$/) !== null
}

export function isMobile(userAgent: string) {
  return !!/Android|webOS|iPhone|iPad|iPod|BB10|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(userAgent || '')
}

export function isTablet(userAgent: string) {
  return /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/.test(
    userAgent,
  )
}

export function isIpad(userAgent: string) {
  return /macintosh/.test(userAgent) && 'ontouchend' in document
}

export const userAgent = navigator.userAgent.toLowerCase()
export const isTabletDevice = isTablet(userAgent)
export const isIPadDevice = isIpad(userAgent)
