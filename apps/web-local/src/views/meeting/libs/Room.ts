import { Client } from './Client'
import { LocalDevice } from './LocalDevice'
import { Preset } from './Preset'
import { useWebRTCStore } from './store'

export const store = useWebRTCStore()
export class Room extends LocalDevice {
  createPreset() {
    return new Preset()
  }

  createClient() {
    return new Client()
  }
}
