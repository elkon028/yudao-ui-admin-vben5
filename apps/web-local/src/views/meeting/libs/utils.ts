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
