# Design

## Context

Hoje `view` em `App` alterna `stream` | `participants`; a lista substitui o palco. `.workspace-main` é um grid de uma célula; `.stage-column.is-hidden` esconde o palco. `Participants` é um painel de cards. Fullscreen já mira `.stage-card`. Ver proposal.md (Why) e `specs/stream-workspace`.

## Goals / Non-Goals

**Goals:**
- Uma composição: palco 16:9 + coluna de pessoas, sem estado de vista.
- Lista compacta, VYBE, ao lado do palco — padrão espacial de “membros à direita”, visual próprio.
- Sair da sala no painel de controles, um clique, destaque de parada.

**Non-Goals:**
- Copiar Discord (cores, grupos ONLINE, popover, ponto de status, ícone de telefone idêntico).
- Toggle para esconder a lista, roles, áudio, signaling, WebRTC, captura.

## Decisions

### 1. Sem `RoomView`
Remover `view` / `setView` e os itens Stream/Participantes. Sidebar: marca + `sidebar-account`. Grid da sidebar: `auto 1fr auto` (sem faixa de nav).

Alternativa: manter ícone Stream inerte. Rejeitada — nav de uma página só.

### 2. Coluna à direita, palco intacto
`.workspace-main` em janela larga:

```
grid-template-columns: minmax(0, 1fr) 220px
align-items: stretch
gap: --space-3
```

Palco continua centrado 16:9 na primeira coluna. Lista na segunda, altura do palco, overflow interno. Não sobrepor o vídeo.

Alternativa: overlay no palco. Rejeitada — cobre a transmissão.

### 3. Visual da lista (inspirar, não copiar)
Reusar `Participants`: cabeçalho curto “Na sala (n)”, linhas compactas (avatar 32px, nome, “Você”, indicador de quem transmite). Glass VYBE, sem cards largos. Status online discreto (texto ou ponto na paleta atual), não o pip verde Discord. Sem seções de cargo. Troca de avatar local permanece no clique do próprio avatar.

### 4. Estreito e tela cheia
≤900px: `.workspace-main` vira coluna; lista vira faixa horizontal com scroll, abaixo do palco. Fullscreen continua em `.stage-card` — a lista já fica fora e some sozinha.

### 5. Sair na dock, não no menu
`StreamControls` ganha `onLeave` e um botão sempre visível no fim do painel (ícone de desligar + cor `--vybe-stop`, tooltip “Sair da sala”). `AccountMenu` fica só esquecer credenciais + identificação. Padrão espacial de “desligar na barra”; chrome VYBE.

Alternativa: deixar Sair no menu da engrenagem. Rejeitada — não é interativo o bastante.

## Risks / Trade-offs

- [Palco menor com 220px] → teto 1280px já existe; a coluna come margem, não o 16:9.
- [Lista vazia] → ainda mostra o local (“Você”).
- [Parecer Discord] → chrome, tipo e status próprios; revisão visual no browser.

## Migration Plan

Só frontend. Deploy EasyPanel no `main`. Rollback = revert.

## Open Questions

Nenhuma que altere spec ou tarefas.
