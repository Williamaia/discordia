# Proposal

## Why

A UI VYBE atual é barulhenta: lettering gigante, partículas, fundo animado e o mesmo status repetido na sidebar, no palco e na barra. O usuário pediu uma interface compacta, com menos informação e menos exagero, sem perder a marca.

## What Changes

- Entrada só com marca pequena, nome, token e Entrar — sem partículas, graffiti nem título duplicado.
- Sala com palco em primeiro plano: sidebar estreita (mark + Stream + Participantes), barra só com ações.
- Palco ocioso só escuro; iniciar/parar só na barra. Palco ao vivo com overlay mínimo (ao vivo + quem transmite).
- 1080p, nome da sala e conexão aparecem uma vez, não em três cantos.
- Configurações e Sobre saem do nav principal; Sair fica num menu curto.
- Marca VYBE e paleta permanecem; o lettering urbano pesado não ocupa o workspace.
- Fora de escopo: signaling, LiveKit, malha, captura, preset 1080p, áudio, URL EasyPanel, `appId`.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `room-access`: tela de entrada mais densa, sem copy extra.
- `stream-workspace`: chrome da sala compacto, sem vistas inteiras de Configurações/Sobre no palco.
- `branding`: lettering urbano só na entrada, em escala menor; sala usa o mark compacto.

`stream-workspace` e `branding` ainda estão na change `rebrand-vybe-screen-stream` (não arquivada). Esta change ajusta esses requisitos como se já fossem a linha de base do produto.

## Impact

Frontend (`JoinForm`, `Sidebar`, `StreamPreview`, `StreamControls`, `SettingsView`, `AboutView`, `ParticleField`, `styles.css`, tokens). Testes de UI. Sem mudança de API, Docker ou Electron além do que a web já carrega.
