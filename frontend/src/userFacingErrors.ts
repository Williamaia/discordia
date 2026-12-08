export const SHARE_CANCELLED_MESSAGE =
  'Compartilhamento cancelado. Se o jogo não aparecer na lista de janelas, ele minimizou ao sair do fullscreen — use o modo "em janela sem bordas" (borderless) para que ele continue listado.'

export const SHARE_FAILED_MESSAGE =
  'Não foi possível iniciar o compartilhamento. Tente de novo.'

export const SHARE_RECOVER_CANCELLED_MESSAGE =
  'Seleção cancelada. Clique em “Selecionar jogo novamente” para retomar.'

export const SHARE_RECOVER_FAILED_MESSAGE = 'Não foi possível retomar a captura.'

export const FULLSCREEN_FAILED_MESSAGE =
  'Não foi possível entrar em tela cheia neste navegador.'

export function messageForShareFailure(error: unknown): string {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return SHARE_CANCELLED_MESSAGE
  }
  return SHARE_FAILED_MESSAGE
}

export function messageForShareRecoverFailure(error: unknown): string {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return SHARE_RECOVER_CANCELLED_MESSAGE
  }
  return SHARE_RECOVER_FAILED_MESSAGE
}

export async function toggleElementFullscreen(element: HTMLElement): Promise<void> {
  if (document.fullscreenElement === element) {
    await document.exitFullscreen()
    return
  }
  if (document.fullscreenEnabled === false) {
    throw new Error(FULLSCREEN_FAILED_MESSAGE)
  }
  try {
    await element.requestFullscreen()
  } catch {
    throw new Error(FULLSCREEN_FAILED_MESSAGE)
  }
}
