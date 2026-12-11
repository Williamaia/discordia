# Proposal

## Why

A sala tem duas vistas (Stream e Participantes). Quem assiste a transmissão não vê quem está na sala, e quem abre Participantes perde o palco. O produto precisa de um único espaço: palco e pessoas juntos.

## What Changes

- Remove a aba Participantes (e o seletor Stream/Participantes) da sidebar.
- Mostra a lista de pessoas na mesma tela do palco, sempre visível junto da transmissão.
- Lista compacta ao lado do palco (inspiração de salas com lista de membros à direita), com avatar, nome, “Você”, online e quem transmite — sem microfone.
- Visual próprio VYBE (glass, neon discreto, tipografia atual). NÃO copiar Discord: sem grupos de cargo, sem “ONLINE” estilo Discord, sem popover de perfil, sem ponto verde Discord, sem paleta ou chrome daquela marca.
- Sidebar fica só marca + conta (conexão e menu de credenciais). Sem itens de nav que só trocam de página.
- Sair da sala fica no painel de controles, sempre visível, um clique (padrão de desligar na barra). NÃO fica escondido no menu da engrenagem.
- Em janela estreita a lista não some atrás de uma aba: vira faixa compacta sob o palco.
- Em tela cheia a lista some (só o palco).
- Fora de escopo: signaling, WebRTC, captura, backend, áudio, novo exe, mudança de paleta/logo.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `stream-workspace`: uma vista de sala; participantes no palco; sidebar sem abas; sair visível na barra de controles.

`stream-workspace` ainda não está em `openspec/specs/` (vive nas changes de rebrand/compact/restructure). Esta change ajusta o contrato atual do produto.

## Impact

Só frontend: `App`, `Sidebar`, `Participants`, `StreamControls`, `AccountMenu`, `styles.css`, testes de UI. Sem API, Docker ou Electron.
