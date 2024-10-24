import hark from 'hark'

export class HarkIndicator {
  private _hark?: hark.Harker
  status: boolean

  constructor() {
    this.status = false
  }

  run(stream: MediaStream, callback?: (volume: number) => void) {
    if (!stream.getAudioTracks()[0]) throw new Error('HarkIndicator.run() | given stream has no audio track')

    this._hark = hark(stream, { play: false })

    this._hark.on('volume_change', (dBs: number, _threshold: number) => {
      // 从dBs（-100..0）转换为线性（0..1）的公式是: Math.pow(10, dBs / 20)
      // 但这不会产生视觉上有用的输出，所以让它稍微放大一点。
      // 此外，让它从0..1转换为0..10，并避免值1以最小化组件渲染。

      let audioVolume = Math.round(10 ** (dBs / 85) * 10)

      if (audioVolume === 1) audioVolume = 0

      callback && callback(audioVolume)
      this.status = true
    })
  }

  stop() {
    this._hark?.stop()
    this.status = false
  }
}
