# Proposal

## Why

A lista de pessoas ignora o tema (vidro roxo fixo). A barra mistura estilos (input, pílula, ícone, gradiente, hang-up). O usuário quer o padrão da foto 2: controles só no hover, agrupados, só com os botões da app.

## What Changes

- Chrome da sala (lista, vidro, bordas) segue o tema ativo. Em Azul e gelo a lista NÃO fica roxa.
- Barra vira overlay no palco, no estilo da foto 2: grupos de ícones iguais, hang-up vermelho à parte. Sem microfone, câmera, atividades, som ou “mais”.
- Só as ações da app: nome da sala, 1080p, tela cheia, iniciar/parar transmissão, sair.
- O overlay só aparece com hover (ou foco de teclado) no palco. Sem hover, o palco fica limpo.
- Fora de escopo: signaling, WebRTC, captura, áudio, novos temas, copiar o chrome Discord além do padrão espacial.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `stream-workspace`: overlay no palco, hover, botões unificados.
- `theme`: superfícies da sala (lista inclusa) usam tokens do tema, sem vidro roxo fixo.

`stream-workspace` ainda não está em `openspec/specs/` (vive nas changes). Esta change ajusta o contrato atual.

## Impact

Frontend: `StreamControls`, palco, `Participants`, `styles.css` / tokens, testes. Sem API, Docker ou Electron.
