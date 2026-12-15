# Proposal

## Why

Quem assiste a stream no VYBE não ouve o jogo: a captura publica só vídeo. A voz já vai pelo Discord; o que falta é o áudio da janela compartilhada, sem eco da call. Na sala, o palco 16:9 fica pequeno (teto 1280px + centralizado), com faixa preta em volta.

## What Changes

- Quem assiste SHALL ouvir o áudio do jogo/app compartilhado.
- A captura NÃO SHALL incluir microfone nem mix da área de trabalho (Discord e outras apps). Só o áudio da superfície escolhida.
- O transmissor NÃO SHALL ouvir o próprio jogo de volta no VYBE (já ouve no jogo).
- Continua sem UI de mic, mute de voz, volume da sala ou soundboard. Voz segue no Discord.
- O palco SHALL ocupar o maior retângulo 16:9 da coluna (sem teto 1280px), com o vídeo em `contain`.
- Fora de escopo: voz no VYBE, seletor de volume, 720p/4K, novo `.exe` só por ícone, signaling Java.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `screen-share`: publicar e reproduzir áudio da janela/jogo; excluir mic e mix do sistema.
- `desktop-shell`: loopback só do processo da janela escolhida, não loopback de sistema.
- `voice`: SFU/malha carregam áudio de tela (`ScreenShareAudio`); ainda sem microfone.
- `stream-workspace`: palco preenche a coluna; overlay e lista 220px permanecem. Ainda não está em `openspec/specs/` (vive nas changes).

## Impact

Frontend: `screenCapture` (hoje `audio: false` + `stripAudioTracks`), `webrtc`, `livekitSfu` (ignora tracks de áudio), palco (vídeo `muted`), `styles.css` (1280px). Electron: `setDisplayMediaRequestHandler` concede só vídeo. Testes de captura/shell que exigem stream sem áudio. Sem mudança de URL EasyPanel.
