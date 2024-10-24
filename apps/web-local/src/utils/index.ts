export * from './array'
export * from './dateUtil'
export * from './domUtil'
export * from './env'
export * from './format'
export * from './is'
export { default as Logger } from './Logger'
export * from './media'
export * from './scope'
export * from './string'

export function noop() {}

export function downloadBase64File(fileName: string, url: string) {
  const a = document.createElement('a')
  document.body.append(a)
  a.style.display = 'none'
  a.href = url
  if (fileName) {
    a.download = fileName
  }
  a.click()
  // window.URL.revokeObjectURL(url)
  a.remove()
}
