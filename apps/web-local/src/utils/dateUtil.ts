import dayjs from 'dayjs'

const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
const DATE_FORMAT = 'YYYY-MM-DD'

export function formatToDateTime(date?: dayjs.ConfigType, format = DATE_TIME_FORMAT): string {
  return dayjs(date).format(format)
}

export function formatToDate(date?: dayjs.ConfigType, format = DATE_FORMAT): string {
  return dayjs(date).format(format)
}

export function getTimeAxis(
  intervalMs: number = 5000, // 默认5秒
  numInterval: number = 12, // 默认生成12个时间点（即60秒）
): string[] {
  let currentTime = dayjs()
  const timeArray: string[] = []
  for (let i = 0; i < numInterval; i++) {
    const newTime = currentTime.add(intervalMs, 'millisecond')
    timeArray.unshift(newTime.format('HH:mm:ss'))
    currentTime = newTime
  }
  return timeArray
}

export const dateUtil = dayjs
