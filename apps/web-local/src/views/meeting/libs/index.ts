import { Client } from './Client'
import { ConsumerManager } from './ConsumerManager'
import { DeviceManager } from './DeviceManager'
import { PresetManager } from './PresetManager'
import { ProducerManger } from './ProducerManger'
import { useWebRTCStore } from './store'

export const store = useWebRTCStore()
export * from './Logger'
export * from './MixedAudioRecorder'

const client = new Client()
const deviceManager = new DeviceManager()
const presetManager = new PresetManager()
const producerManger = new ProducerManger()
const consumerManager = new ConsumerManager()

export { client, consumerManager, deviceManager, presetManager, producerManger }

export type { LocalType, MediaDeviceType, PeerType, RemotedType } from './types'
