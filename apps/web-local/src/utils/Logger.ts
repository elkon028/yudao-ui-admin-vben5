import { isArray } from './is'

type TextType = boolean | null | number | object | string | undefined

const Logger = () => {}

Logger.typeColor = function (type: string) {
  let color = ''
  switch (type) {
    case 'error': {
      color = '#f03f14'
      break
    }
    case 'info': {
      color = '#909399'
      break
    }
    case 'primary': {
      color = '#2d8cf0'
      break
    }
    case 'success': {
      color = '#19be6b'
      break
    }
    case 'warn': {
      color = '#ff9900'
      break
    }
    default: {
      color = '#35495E'
      break
    }
  }
  return color
}

Logger.print = function (type = 'default', text: TextType, back = false) {
  if (typeof text === 'object') {
    // 如果是對象則調用打印對象方式
    isArray(text) ? console.table(text) : console.dir(text, { colors: true })
    return
  }
  if (back) {
    // 如果是打印帶背景色
    console.log(`%c ${text}`, `background:${Logger.typeColor(type)}; padding: 2px; border-radius: 2px; color: #fff;`)
  } else {
    console.log(
      `%c ${text}`,
      `border: 1px solid ${Logger.typeColor(type)}; padding: 2px; border-radius: 2px; color: ${Logger.typeColor(type)};`,
    )
  }
}

Logger.printBack = function (type = 'primary', text: TextType) {
  this.print(type, text, true)
}

Logger.pretty = function (type: string, title: string, text: TextType) {
  const titleStyle = `background:${Logger.typeColor(type)};border:1px solid ${Logger.typeColor(type)}; padding: 1px; border-radius: 2px 0 0 2px; color: #fff;`
  const textStyle = `border:1px solid ${Logger.typeColor(type)}; padding: 1px; border-radius: 0 2px 2px 0; color: ${Logger.typeColor(type)};`
  const resetStyle = 'background:transparent'

  if (typeof text === 'object') {
    console.group('Console Group', title)
    console.log(`%c ${title}`, titleStyle)
    isArray(text) ? console.table(text) : console.dir(text, { colors: true })
    console.groupEnd()
    return
  }

  console.log(`%c ${title} %c ${text} %c`, titleStyle, textStyle, resetStyle)
}

Logger.prettyPrimary = function (title: string, ...text: TextType[]) {
  text.forEach((t) => this.pretty('primary', title, t))
}

Logger.prettySuccess = function (title: string, ...text: TextType[]) {
  text.forEach((t) => this.pretty('success', title, t))
}

Logger.prettyWarn = function (title: string, ...text: TextType[]) {
  text.forEach((t) => this.pretty('warn', title, t))
}

Logger.prettyError = function (title: string, ...text: TextType[]) {
  text.forEach((t) => this.pretty('error', title, t))
}

Logger.prettyInfo = function (title: string, ...text: TextType[]) {
  text.forEach((t) => this.pretty('info', title, t))
}

export default Logger
