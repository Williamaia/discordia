# Proposal

## Why

A Discórdia ainda é uma sala de voz com share opcional. O produto passa a ser o **VYBE — Screen Stream**: app desktop só de compartilhamento de tela, com identidade própria (referência visual fornecida) e transmissão fixa em Full HD. Sem essa change, a marca, o áudio e o seletor 720p/1080p continuam no caminho.

## What Changes

- **BREAKING**: remover voz, microfone, áudio de sistema/jogo, volume, mute, ensurdecer, soundboard, sons de sala e qualquer faixa de áudio nos streams.
- **BREAKING**: qualidade de transmissão fixa em 1920×1080; sem seletor 720p/4K.
- Rebrand visível para VYBE (janela, ícone, splash, copy). Identificadores técnicos (`app.discordia.desktop`, `DISCORDIA_URL`, pacotes Java, URL EasyPanel) permanecem até avaliação de update/deploy.
- Frontend novo: sidebar, palco, participantes, barra inferior, Configurações e Sobre — sem prototipar fora do app funcional.
- Logo próprio (lettering urbano + monitor + coroa), paleta e tipografia da referência; docs em `docs/branding/`.
- Preservar salas, token, limite, sinalização, LiveKit/malha, captura Electron, um transmissor, watchdog e recuperação.
- A change em voo `fix-qa-audit-bugs` é absorvida no que ainda vale (token mascarado, erros de share, CaptureController, fullscreen, palco ocioso sem métricas). Itens de marca Discórdia e labels de microfone ficam obsoletos.

Fora de escopo: reescrever backend/LiveKit; mudar URL de produção ou `appId`; cadastro; 4K; prometida de FPS além do que a malha/SFU já entrega.

## Capabilities

### New Capabilities

- `branding`: nome VYBE, logo, paleta, tipografia e superfícies de marca (Electron, join, splash).
- `stream-workspace`: layout da sala (sidebar, palco, participantes, barra, Configurações/Sobre).

### Modified Capabilities

- `voice`: aposentar microfone, mute, ensurdecer e modo somente ouvir; SFU/malha passam a carregar só vídeo de tela.
- `screen-share`: 1080p fixo, só vídeo, proporção preservada, sem áudio do jogo.
- `room-sounds`: remover sons de sala e soundboard.
- `desktop-shell`: título/ícone VYBE; captura sem loopback de áudio.
- `room-access`: copy e nome acessível VYBE; token mascarado permanece.
- `signaling`: cliente deixa de usar `MIC_STATE` e `PLAY_SOUND`.

## Impact

Frontend React (App, VoiceDock, RemoteAudio, JoinForm, ScreenStage, webrtc, LiveKit, captura, testes). Shell Electron (`productName`, título, ícone, displayMedia sem áudio). Backend: parar de exigir `micEnabled` na UI; handlers de som podem ficar inertes. Sem mudança de URL, tokens ou LiveKit server. Fontes web (ex.: Bangers, Permanent Marker, Inter). Docs e assets em `docs/branding/` e `frontend/src/assets/branding/`.
