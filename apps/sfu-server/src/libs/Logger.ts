import process from 'node:process'
import util from 'node:util'

import colors from 'colors'

import config from '../config'

config.console.colors ? colors.enable() : colors.disable()

const options = {
  depth: null,
  colors: true,
}

export default class Logger {
  appName: string
  timeStart: number
  debugOn: boolean
  declare timeEnd: number
  declare timeElapsedMs: string
  tzOptions: { hour12: boolean; timeZone: string }
  constructor(appName = 'miroTalkSfu') {
    this.appName = colors.yellow(appName)
    this.debugOn = config.console.debug
    this.timeStart = Date.now()
    this.tzOptions = {
      timeZone: process.env.TZ || config.console.timeZone || 'UTC',
      hour12: false,
    }
  }

  debug(msg: string, op: any = '') {
    if (this.debugOn) {
      this.timeEnd = Date.now()
      this.timeElapsedMs = this.formatTime(Math.floor(this.timeEnd - this.timeStart))
      console.debug(`[${this.getDateTime()}] [${this.appName}] ${msg}`, util.inspect(op, options), this.timeElapsedMs)
      this.timeStart = Date.now()
    }
  }

  log(msg: string, op: any = '') {
    console.log(`[${this.getDateTime()}] [${this.appName}] ${msg}`, util.inspect(op, options))
  }

  info(msg: string, op: any = '') {
    console.info(`[${this.getDateTime()}] [${this.appName}] ${colors.green(msg)}`, util.inspect(op, options))
  }

  warn(msg: string, op: any = '') {
    console.warn(`[${this.getDateTime()}] [${this.appName}] ${colors.yellow(msg)}`, util.inspect(op, options))
  }

  error(msg: string, op: any = '') {
    console.error(`[${this.getDateTime()}] [${this.appName}] ${colors.red(msg)}`, util.inspect(op, options))
  }

  getDateTime() {
    const currentTime = new Date().toLocaleString('en-US', this.tzOptions)
    const milliseconds = String(new Date().getMilliseconds()).padStart(3, '0')
    return colors.cyan(`${currentTime}:${milliseconds}`)
  }

  formatTime(ms: number): string {
    if (ms >= 3_600_000) {
      // 1 hour
      return colors.magenta(`+${Math.floor(ms / 3_600_000) % 24}h`)
    } else if (ms >= 60_000) {
      // 1 minute
      return colors.magenta(`+${Math.floor(ms / 60_000) % 60}m`)
    } else if (ms >= 1000) {
      // 1 second
      return colors.magenta(`+${Math.floor(ms / 1000) % 60}s`)
    } else {
      // milliseconds
      return colors.magenta(`+${ms}ms`)
    }
  }
}
