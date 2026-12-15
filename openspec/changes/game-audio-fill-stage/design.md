# Design

## Context

Ver proposal.md (Why). Hoje `gameDisplayMediaConstraints` manda `audio: false` e `stripAudioTracks` corta qualquer faixa. LiveKit ignora `track.kind === 'audio'`. O palco local e remoto usa `<video muted>`. No Electron o handler concede só `{ video }`. O palco tem `width: min(100%, 1280px)` e fica centralizado na coluna.

## Goals / Non-Goals

**Goals:**
- Capturar e publicar áudio só da superfície/processo escolhido.
- Reproduzir esse áudio nos espectadores, sem retorno no transmissor.
- Palco no maior 16:9 da coluna.

**Non-Goals:**
- Microfone, mix de sistema (`audio: 'loopback'`), UI de volume, sons de sala.

## Decisions

### 1. Áudio de janela, nunca mix do desktop
`getDisplayMedia` passa a pedir áudio com `systemAudio: 'exclude'`. Remover `stripAudioTracks` no caminho feliz. Fallback: se o browser recusar o extra, tentar de novo com áudio de janela; se ainda falhar, vídeo só — nunca ligar `systemAudio: 'include'`.

Alternativa (loopback de sistema) capturaria Discord e geraria eco. Rejeitada.

### 2. Electron: loopback do processo
No `setDisplayMediaRequestHandler`, além do vídeo da fonte, conceder loopback **do PID da janela** (padrão Chromium `applicationLoopback`). NÃO usar `audio: 'loopback'` (mix de tudo). Monitor/`screen:` sem PID: só vídeo.

### 3. Publicar como ScreenShareAudio, não Microphone
Malha: manter senders de áudio da tela (como os de vídeo) e `replaceTrack`. LiveKit: `publishTrack` com `Track.Source.ScreenShareAudio`; em `deliver`, juntar áudio e vídeo no mesmo `MediaStream` do participante. Continuar sem `getUserMedia`.

### 4. Playback só remoto
`<video>` permanece `muted` (autoplay). Um `<audio>` no palco toca as faixas de áudio **somente** quando `isLocal` é falso. Transmissor não ouve o retorno.

### 5. Palco sem teto 1280px
`.stage-card`: `width/height: auto`, `max-width/max-height: 100%`, `aspect-ratio: 16 / 9`. Sem `min(100%, 1280px)`. O vídeo segue `object-fit: contain`. Lista 220px e overlay no hover não mudam.

## Risks / Trade-offs

- [Windows não entrega áudio de janela no browser] → mitigação: Electron com loopback de processo; web fica só vídeo se o SO recusar, sem mix de sistema.
- [Autoplay bloqueia áudio remoto] → `muted` no vídeo + `audio.play()` após o stream; se o browser bloquear, o próximo gesto no palco (hover já é comum) tenta de novo.
- [Dois clientes antigos ainda cortam áudio] → espectador velho não ouve; transmissor novo ainda manda a faixa.

## Migration Plan

Frontend + `desktop/main.js`. Deploy EasyPanel no `main`. O `.exe` precisa de rebuild **só** se o loopback do processo não existir no binário atual; a web nova sozinha já pede áudio no `getDisplayMedia`. Rollback = revert. Sem seletor de volume nesta change.
