export class MixedAudioRecorder {
  useGainNode: boolean
  audioSources: MediaStreamAudioSourceNode[]
  audioContext: AudioContext
  declare gainNode: GainNode
  declare audioDestination: MediaStreamAudioDestinationNode

  constructor(useGainNode = true) {
    this.useGainNode = useGainNode
    this.audioSources = []
    this.audioContext = this.createAudioContext()
  }

  createAudioContext() {
    if (window.AudioContext) {
      return new AudioContext()
    } else if ((<any>window).webkitAudioContext) {
      // eslint-disable-next-line new-cap
      return new (<any>window).webkitAudioContext()
    } else if ((<any>window).mozAudioContext) {
      // eslint-disable-next-line new-cap
      return new (<any>window).mozAudioContext()
    } else {
      throw new Error('Web Audio API is not supported in this browser')
    }
  }

  getMixedAudioStream(audioStreams: MediaStream[]) {
    this.audioSources = []

    if (this.useGainNode) {
      this.gainNode = this.audioContext.createGain()
      this.gainNode.connect(this.audioContext.destination)
      this.gainNode.gain.value = 0
    }

    audioStreams.forEach((stream: MediaStream) => {
      if (!stream || stream.getTracks().filter((t) => t.kind === 'audio').length === 0) {
        return
      }

      console.log('Mixed audio tracks to add on MediaStreamAudioDestinationNode --->', stream.getTracks())

      const audioSource = this.audioContext.createMediaStreamSource(stream)

      if (this.useGainNode) {
        audioSource.connect(this.gainNode)
      }
      this.audioSources.push(audioSource)
    })

    this.audioDestination = this.audioContext.createMediaStreamDestination()
    this.audioSources.forEach((audioSource) => {
      audioSource.connect(this.audioDestination)
    })

    return this.audioDestination.stream
  }

  stopMixedAudioStream() {
    if (this.useGainNode) {
      this.gainNode.disconnect()
    }
    if (this.audioSources.length > 0) {
      this.audioSources.forEach((source) => {
        source.disconnect()
      })
      this.audioSources = []
    }
    if (this.audioDestination) {
      this.audioDestination.disconnect()
    }
    if (this.audioContext) {
      this.audioContext.close()
    }
    console.log('Stop Mixed Audio Stream')
  }
}
