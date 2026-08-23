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

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch(`${apiBase()}/api/avatars?userId=${encodeURIComponent(userId)}`, {
    method: 'POST',
    body,
  })
  const data = (await res.json().catch(() => ({}))) as { avatarUrl?: string; message?: string }
  if (!res.ok) {
    throw new Error(data.message ?? 'Falha ao enviar avatar.')
  }
  if (!data.avatarUrl) {
    throw new Error('Resposta inválida do servidor.')
  }
  return data.avatarUrl
}

export type SignalHandler = (message: SignalMessage) => void

export class SignalingClient {
  private socket: WebSocket | null = null
  private onMessage: SignalHandler
  private onOpen: () => void
  private onClose: () => void
  private onError: (error: string) => void
  private onReconnecting: ((attempt: number) => void) | null
  private pingTimer: number | null = null
  private reconnectTimer: number | null = null
  private intentionalClose = false
  private reconnectAttempt = 0
  private readonly maxReconnectAttempts = 8
  private joinPayload: { name: string; token: string } | null = null

  constructor(handlers: {
    onMessage: SignalHandler
    onOpen: () => void
    onClose: () => void
    onError: (error: string) => void
    onReconnecting?: (attempt: number) => void
  }) {
    this.onMessage = handlers.onMessage
    this.onOpen = handlers.onOpen
    this.onClose = handlers.onClose
    this.onError = handlers.onError
    this.onReconnecting = handlers.onReconnecting ?? null
  }

  /** Remember credentials so a dropped socket can re-JOIN automatically. */
  setJoinPayload(name: string, token: string): void {
    this.joinPayload = { name, token }
  }

  connect(): void {
    this.intentionalClose = false
    this.clearReconnect()
    this.socket = new WebSocket(wsUrl())

    this.socket.onopen = () => {
      this.reconnectAttempt = 0
      this.startPing()
      this.onOpen()
      if (this.joinPayload) {
        this.send({ type: 'JOIN', name: this.joinPayload.name, token: this.joinPayload.token })
      }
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
      // onclose will follow; avoid noisy duplicate errors
    }

    this.socket.onclose = () => {
      this.stopPing()
      this.socket = null
      if (this.intentionalClose) {
        return
      }
      if (this.reconnectAttempt < this.maxReconnectAttempts && this.joinPayload) {
        this.reconnectAttempt += 1
        const delay = Math.min(1000 * 2 ** (this.reconnectAttempt - 1), 15_000)
        this.onReconnecting?.(this.reconnectAttempt)
        this.reconnectTimer = window.setTimeout(() => this.connect(), delay)
        return
      }
      this.onClose()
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
    this.joinPayload = null
    this.stopPing()
    this.clearReconnect()
    this.socket?.close()
    this.socket = null
  }

  private startPing(): void {
    this.stopPing()
    // Keepalive for reverse proxies (EasyPanel/Traefik) and server heartbeat
    this.pingTimer = window.setInterval(() => {
      this.send({ type: 'PING' })
    }, 10_000)
  }

  private stopPing(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer)
      this.pingTimer = null
    }
  }

  private clearReconnect(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }
}
