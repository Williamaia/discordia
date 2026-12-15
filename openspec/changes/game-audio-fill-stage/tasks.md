# Tasks

## 1. Captura de áudio do jogo

- [x] 1.1 Pedir áudio de janela em `getDisplayMedia` (`systemAudio: 'exclude'`), tirar `stripAudioTracks` do caminho feliz e nunca incluir mix de sistema; verificar teste de constraints: `audio` não é `false` e `systemAudio` é `exclude`
- [x] 1.2 No Electron, conceder loopback só do processo da janela escolhida (`applicationLoopback`), sem `audio: 'loopback'`; verificar `desktop.shell.test`: o handler menciona loopback de processo e não mix de sistema

## 2. Publicar e ouvir

- [x] 2.1 Publicar a faixa de áudio da tela na malha e no LiveKit (`ScreenShareAudio`) e juntar vídeo+áudio no stream remoto; verificar que `init` continua sem `getUserMedia` e que o SFU não descarta `kind === 'audio'` de tela
- [x] 2.2 Reproduzir áudio só no palco remoto (`<audio>`), vídeo continua `muted`; verificar teste do palco: stream local não toca áudio, stream remoto de outra pessoa sim

## 3. Palco maior

- [x] 3.1 Remover o teto 1280px e fazer o `.stage-card` ocupar o maior 16:9 da coluna; verificar `tokens.test`: não há `min(100%, 1280px)` e há `max-width: 100%` / `max-height: 100%` com `aspect-ratio: 16 / 9`

## 4. Integração

- [x] 4.1 Rodar `npm test` no frontend e conferir no browser: palco preenchendo a coluna; quem assiste ouve o jogo e não a call Discord; transmissor sem retorno no VYBE; overlay e lista intactos

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Implantar no EasyPanel pelo `main`. Rebuild do `.exe` só se o loopback de processo não estiver no binário atual.
