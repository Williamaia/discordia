import type { IceConfigResponse, SignalMessage } from './types'

function apiBase(): string {
  return import.meta.env.VITE_API_BASE_URL ?? ''
}

function wsUrl(): string {
  const configured = import.meta.env.VITE_WS_URL as string | undefined
  if (configured) {
    return configured
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws`
}

export async function fetchIceConfig(): Promise<RTCIceServer[]> {
  const res = await fetch(`${apiBase()}/api/ice-config`)
  if (!res.ok) {
    throw new Error('Não foi possível carregar a configuração ICE.')
  }
  const data = (await res.json()) as IceConfigResponse
  return data.iceServers ?? []
}

export type SignalHandler = (message: SignalMessage) => void

export class SignalingClient {
  private socket: WebSocket | null = null
  private onMessage: SignalHandler
  private onOpen: () => void
  private onClose: () => void
  private onError: (error: string) => void
  private pingTimer: number | null = null
  private intentionalClose = false

  constructor(handlers: {
    onMessage: SignalHandler
    onOpen: () => void
    onClose: () => void
    onError: (error: string) => void
  }) {
    this.onMessage = handlers.onMessage
    this.onOpen = handlers.onOpen
    this.onClose = handlers.onClose
    this.onError = handlers.onError
  }

  connect(): void {
    this.intentionalClose = false
    this.socket = new WebSocket(wsUrl())

    this.socket.onopen = () => {
      this.startPing()
      this.onOpen()
    }

    this.socket.onmessage = (event) => {
      try {
        const message = JSON.parse(String(event.data)) as SignalMessage
        this.onMessage(message)
      } catch {
        this.onError('Mensagem de sinalização inválida.')
      }
    }

    this.socket.onerror = () => {
      this.onError('Erro na conexão WebSocket.')
    }

    this.socket.onclose = () => {
      this.stopPing()
      if (!this.intentionalClose) {
        this.onClose()
      }
    }
  }

  send(message: SignalMessage): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return
    }
    this.socket.send(JSON.stringify(message))
  }

  close(): void {
    this.intentionalClose = true
    this.stopPing()
    this.socket?.close()
    this.socket = null
  }

  private startPing(): void {
    this.stopPing()
    this.pingTimer = window.setInterval(() => {
      this.send({ type: 'PING' })
    }, 15_000)
  }

  private stopPing(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer)
      this.pingTimer = null
    }
  }
}
