import { client, MixedAudioRecorder } from './'
import { _EVENTS, enums } from './constants'
import { sound } from './utils'

export class Recording {
  recordedBlobs: Blob[] = []
  recCodecs: string | undefined = ''

  isRecording: boolean = false
  declare audioRecorder: MixedAudioRecorder
  mediaRecorder: MediaRecorder | null = null
  recScreenStream: MediaStream | null = null

  initRecording() {
    this.isRecording = true
    this.handleMediaRecorder()
    this.event(_EVENTS.startRec)
    this.recordingAction(enums.recording.start)
    this.sound('recStart')
  }

  handleMediaRecorder() {
    if (this.mediaRecorder) {
      this.recServerFileName = this.getServerRecFileName()
      client.recording.recSyncServerRecording ? this.mediaRecorder.start(this.recSyncTime) : this.mediaRecorder.start()
      this.mediaRecorder.addEventListener('start', this.handleMediaRecorderStart)
      this.mediaRecorder.addEventListener('dataavailable', this.handleMediaRecorderData)
      this.mediaRecorder.addEventListener('stop', this.handleMediaRecorderStop)
    }
  }

  getServerRecFileName() {
    const dateTime = Date.now()
    const roomName = client.roomId.trim()
    return `Rec_${roomName}_${dateTime}.webm`
  }

  startRecording() {
    this.recordedBlobs = []

    // Get supported MIME types and set options
    const supportedMimeTypes = this.getSupportedMimeTypes()
    console.log('MediaRecorder supported options', supportedMimeTypes)
    const options = { mimeType: supportedMimeTypes[0] }

    this.recCodecs = supportedMimeTypes[0]

    try {
      this.audioRecorder = new MixedAudioRecorder()
      const audioStreams = this.getAudioStreamFromAudioElements()
      console.log('Audio streams tracks --->', audioStreams.getTracks())

      const audioMixerStreams = this.audioRecorder.getMixedAudioStream(
        audioStreams
          .getTracks()
          .filter((track) => track.kind === 'audio')
          .map((track) => new MediaStream([track])),
      )

      const audioMixerTracks = audioMixerStreams.getTracks()
      console.log('Audio mixer tracks --->', audioMixerTracks)

      this.isMobileDevice
        ? this.startMobileRecording(options, audioMixerTracks)
        : this.recordingOptions(options, audioMixerTracks)
    } catch (error) {
      this.handleRecordingError(`Exception while creating MediaRecorder: ${error}`)
    }
  }

  stopRecording() {
    if (this.isRecording && this.mediaRecorder) {
      this.isRecording = false
      this.mediaRecorder.stop()
      this.mediaRecorder = null
      if (this.recScreenStream) {
        this.recScreenStream.getTracks().forEach((track) => {
          if (track.kind === 'video') track.stop()
        })
      }
      client.event(_EVENTS.stopRec)
      this.audioRecorder?.stopMixedAudioStream()
      this.recordingAction(enums.recording.stop)
      sound('recStop')
    }
  }

  getSupportedMimeTypes() {
    const recPrioritizeH264 = true
    const possibleTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4']
    possibleTypes.splice(recPrioritizeH264 ? 0 : 2, 0, 'video/mp4;codecs=h264,aac', 'video/webm;codecs=h264,opus')
    console.log('POSSIBLE CODECS', possibleTypes)
    return possibleTypes.filter((mimeType) => {
      return MediaRecorder.isTypeSupported(mimeType)
    })
  }

  getAudioStreamFromAudioElements() {
    const audioElements = document.querySelectorAll('audio')
    const audioStream = new MediaStream()
    audioElements.forEach((audio: HTMLAudioElement) => {
      // Exclude avatar Preview Audio
      if (audio.id !== 'avatarPreviewAudio') {
        const audioTrack = audio.srcObject?.getAudioTracks()[0]
        if (audioTrack) {
          audioStream.addTrack(audioTrack)
        }
      }
    })
    return audioStream
  }
}
