export {}
declare global {
  interface Fn<T = any> {
    (...arg: T[]): T
  }

  type Nullable<T> = null | T

  type ElRef<T extends HTMLElement = HTMLDivElement> = Nullable<T>

  type Recordable<T = any, K = string> = Record<K extends null | undefined ? string : K, T>

  type ComponentRef<T> = InstanceType<T>

  interface KeyValue<T = any> {
    [key: string]: T
  }

  interface SSHConnectType {
    alias?: string
    authType?: 'key' | 'password'
    hostname?: string
    passphrase?: string
    password?: string
    port?: number
    privatekey?: string
    username?: string
  }
}
