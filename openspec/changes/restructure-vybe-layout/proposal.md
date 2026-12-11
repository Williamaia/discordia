# Proposal

## Why

A sala VYBE usa um grid frouxo: o palco estica um retângulo preto, a barra espalha nome à esquerda e ações à direita, e a sidebar empurra itens para os extremos. O usuário pediu arquitetura visual — regiões definidas, não só menos padding.

## What Changes

- Shell da sala em `100vw × 100vh` com grid estável: trilho | palco | painel de controles.
- Palco dominante, 16:9, centrado, com teto de tamanho; moldura neon sutil. Sem preencher a janela com vazio.
- Estado ocioso elaborado: ícone, título e instrução para iniciar na barra (sem segundo botão de iniciar).
- Barra vira um painel único agrupado (nome, 1080p, tela cheia, iniciar/parar), alinhado ao palco — não `space-between` de ponta a ponta.
- Sidebar compacta com grupos (marca, nav, conta), tooltips e espaçamento interno definido.
- Dark + roxo neon + glass discreto + transições curtas. Marca permanece **VYBE** (não “WYBE”).
- Responsivo: palco primeiro; controles nunca longe um do outro.
- Fora de escopo: signaling, WebRTC, captura, backend, áudio, qualidade além de 1080p, novas funções.

A change `compact-vybe-ui` esvaziou o palco ocioso. Esta change **substitui** esse vazio preto pelo estado elaborado, sem devolver partículas nem páginas de Configurações/Sobre.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `stream-workspace`: regiões da sala (shell, sidebar agrupada, palco 16:9 com moldura e empty state, painel de controles agrupado).

`stream-workspace` ainda não está em `openspec/specs/` (vive nas changes de rebrand/compact). Esta change ajusta o contrato atual do produto.

## Impact

Só frontend: `App` shell, `Sidebar`, `StreamPreview`, `StreamControls`, `styles.css` / tokens, testes de UI. Sem API, Docker ou Electron.
