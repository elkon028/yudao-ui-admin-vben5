import type { Socket } from 'socket.io-client'

import DetectRTC from 'detectrtc'
import { io } from 'socket.io-client'

import { useWebRTCStore } from './store'
import { isIPadDevice, isTabletDevice, userAgent } from './utils'

export const store = useWebRTCStore()

export class Client {
  private baseUrl: string = 'ws://localhost:3010'
  private socket: Socket
  private PeerInfo: KeyValue = {}
  isConnected: boolean = false

  constructor() {
    this.socket = io(this.baseUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20_000,
      autoConnect: true,
    })

    this.getPeerInfo()

    this.createRoom('room1').then(async () => {
      console.log('Room created')
      const data = {
        room_id: 'room1',
        peer_info: this.PeerInfo,
      }

      await this.join(data)
      // this.initSockets();
      this.isConnected = true
      // successCallback();
    })
  }

  async request(type: string, data: KeyValue = {}): Promise<KeyValue | string> {
    return new Promise((resolve, reject) => {
      this.socket.emit(type, data, (event: KeyValue) => {
        if (event.error) {
          reject(event.error)
        } else {
          resolve(event)
        }
      })
    })
  }

  async createRoom(roomId: string) {
    await this.request('createRoom', { room_id: roomId }).catch((error) => {
      console.log('Create room:', error)
    })
  }

  async join(data: KeyValue) {
    try {
      const room = await this.request('join', data)
      console.log('##### JOIN ROOM #####', room)
      if (room === 'invalid') {
        console.log('00-WARNING ----> Invalid Room name! Path traversal pattern detected!')
        ElMessage.error({ message: 'Invalid Room name! Path traversal pattern detected!', type: 'error' })
      }
      console.log(typeof room)
      if (typeof room === 'object') {
        await this.joinAllowed(room)
      }
    } catch (error) {
      console.error('Join error:', error)
    }
  }
  async joinAllowed(room: KeyValue) {
    console.log('07 ----> Join Room allowed')
    await this.handleRoomInfo(room)
    const peers = JSON.parse(room.peers)
    console.log('07.1 ----> Peers', peers)
  }

  async handleRoomInfo(room: KeyValue) {
    console.log('07.0 ----> Room Survey', room.survey)
    // const survey = room.survey
    // console.log('07.0 ----> Room Leave Redirect', room.redirect)
    // const redirect = room.redirect
    // const peers = new Map(JSON.parse(room.peers))
    // participantsCount = peers.size
    // // ME
    // for (const peer of [...peers.keys()].filter((id) => id === this.peer_id)) {
    //   const my_peer_info = peers.get(peer).peer_info
    //   console.log('07.1 ----> My Peer info', my_peer_info)
    //   isPresenter = window.localStorage.isReconnected === 'true' ? isPresenter : my_peer_info.peer_presenter
    //   this.peer_info.peer_presenter = isPresenter
    //   this.getId('isUserPresenter').innerText = isPresenter
    //   window.localStorage.isReconnected = false
    //   handleRules(isPresenter)

    //   // ###################################################################################################
    //   isBroadcastingEnabled = isPresenter && !room.broadcasting ? isBroadcastingEnabled : room.broadcasting
    //   console.log('07.1 ----> ROOM BROADCASTING', isBroadcastingEnabled)
    //   // ###################################################################################################

    //   if (BUTTONS.settings.tabRecording) {
    //     room.config.hostOnlyRecording
    //       ? (console.log('07.1 ----> WARNING Room Host only recording enabled'),
    //         this.event(_EVENTS.hostOnlyRecordingOn))
    //       : this.event(_EVENTS.hostOnlyRecordingOff)
    //   }

    //   // ###################################################################################################
    //   if (room.recording) this.recording = room.recording
    //   if (room.recording && room.recording.recSyncServerRecording) {
    //     console.log('07.1 WARNING ----> SERVER SYNC RECORDING ENABLED!')
    //     this.recording.recSyncServerRecording = localStorageSettings.rec_server
    //     if (BUTTONS.settings.tabRecording && !room.config.hostOnlyRecording) {
    //       show(roomRecordingServer)
    //     }
    //     switchServerRecording.checked = this.recording.recSyncServerRecording
    //   }
    //   console.log('07.1 ----> SERVER SYNC RECORDING', this.recording)
    //   // ###################################################################################################

    //   // Handle Room moderator rules
    //   if (room.moderator && (!isRulesActive || !isPresenter)) {
    //     console.log('07.2 ----> ROOM MODERATOR', room.moderator)
    //     const {
    //       video_start_privacy,
    //       audio_start_muted,
    //       video_start_hidden,
    //       audio_cant_unmute,
    //       video_cant_unhide,
    //       screen_cant_share,
    //       chat_cant_privately,
    //       chat_cant_chatgpt,
    //     } = room.moderator

    //     this._moderator.video_start_privacy = video_start_privacy
    //     this._moderator.audio_start_muted = audio_start_muted
    //     this._moderator.video_start_hidden = video_start_hidden
    //     this._moderator.audio_cant_unmute = audio_cant_unmute
    //     this._moderator.video_cant_unhide = video_cant_unhide
    //     this._moderator.screen_cant_share = screen_cant_share
    //     this._moderator.chat_cant_privately = chat_cant_privately
    //     this._moderator.chat_cant_chatgpt = chat_cant_chatgpt

    //     //
    //     if (this._moderator.video_start_privacy || localStorageSettings.moderator_video_start_privacy) {
    //       this.peer_info.peer_video_privacy = true
    //       this.emitCmd({
    //         type: 'privacy',
    //         peer_id: this.peer_id,
    //         active: true,
    //         broadcast: true,
    //       })
    //       this.userLog('warning', 'The Moderator starts video in privacy mode', 'top-end')
    //     }
    //     if (this._moderator.audio_start_muted && this._moderator.video_start_hidden) {
    //       this.userLog('warning', 'The Moderator disabled your audio and video', 'top-end')
    //     } else {
    //       if (this._moderator.audio_start_muted && !this._moderator.video_start_hidden) {
    //         this.userLog('warning', 'The Moderator disabled your audio', 'top-end')
    //       }
    //       if (!this._moderator.audio_start_muted && this._moderator.video_start_hidden) {
    //         this.userLog('warning', 'The Moderator disabled your video', 'top-end')
    //       }
    //     }
    //     //
    //     this._moderator.audio_cant_unmute ? hide(tabAudioDevicesBtn) : show(tabAudioDevicesBtn)
    //     this._moderator.video_cant_unhide ? hide(tabVideoDevicesBtn) : show(tabVideoDevicesBtn)
    //   }
    //   // Check if VideoAI is enabled
    //   if (!room.videoAIEnabled) {
    //     VideoAI.enabled = false
    //     elemDisplay('tabVideoAIBtn', false)
    //   }
    //   // Check che RTMP config
    //   if (room.rtmp) {
    //     console.log('RTMP config', room.rtmp)
    //     const { enabled, fromFile, fromUrl, fromStream } = room.rtmp
    //     elemDisplay('tabRTMPStreamingBtn', enabled)
    //     elemDisplay('rtmpFromFile', fromFile)
    //     elemDisplay('rtmpFromUrl', fromUrl)
    //     elemDisplay('rtmpFromStream', fromStream)
    //     if (!fromFile && !fromUrl && !fromStream) {
    //       elemDisplay('tabRTMPStreamingBtn', false)
    //     }
    //   }
    //   // There is polls
    //   if (room.thereIsPolls) {
    //     this.socket.emit('updatePoll')
    //   }
    // }

    // // PARTICIPANTS
    // for (const peer of [...peers.keys()].filter((id) => id !== this.peer_id)) {
    //   const peer_info = peers.get(peer).peer_info
    //   // console.log('07.1 ----> Remote Peer info', peer_info);
    //   const canSetVideoOff = !isBroadcastingEnabled || (isBroadcastingEnabled && peer_info.peer_presenter)

    //   if (!peer_info.peer_video && canSetVideoOff) {
    //     console.log(`Detected peer video off ${peer_info.peer_name}`)
    //     this.setVideoOff(peer_info, true)
    //   }

    //   if (peer_info.peer_recording) {
    //     this.handleRecordingAction({
    //       peer_id: peer_info.id,
    //       peer_name: peer_info.peer_name,
    //       action: enums.recording.started,
    //     })
    //   }
    // }

    // this.refreshParticipantsCount()

    // console.log('07.2 Participants Count ---->', participantsCount)

    // // notify && participantsCount == 1 ? shareRoom() : sound('joined');
    // if (notify && participantsCount == 1) {
    //   shareRoom()
    // } else {
    //   if (this.isScreenAllowed) {
    //     this.shareScreen()
    //   }
    //   sound('joined')
    // }
  }

  getPeerInfo() {
    this.PeerInfo = {
      join_data_time: new Date(),
      peer_id: this.socket.id,
      peer_uuid: 'peer_uuid',
      peer_name: 'room1',
      peer_token: false,
      peer_presenter: store.local.isPresenter,
      peer_audio: store.local.isAudioAllowed,
      peer_video: store.local.isVideoAllowed,
      peer_screen: store.local.isScreenAllowed,
      peer_recording: store.local.isRecording,
      peer_video_privacy: store.local.isVideoPrivacyActive,
      peer_hand: false,
      is_desktop_device: !DetectRTC.isMobileDevice && !isTabletDevice && !isIPadDevice,
      is_mobile_device: DetectRTC.isMobileDevice,
      is_tablet_device: isTabletDevice,
      is_ipad_pro_device: isIPadDevice,
      os_name: DetectRTC.osName,
      os_version: DetectRTC.osVersion,
      browser_name: DetectRTC.browser.name,
      browser_version: DetectRTC.browser.version,
      user_agent: userAgent,
    }
  }
}
