# Design

## Context

Hoje `.app-shell` é `64px 1fr`; `.workspace` tem três linhas (`auto 1fr auto`); `.stage-card` tem `height: 100%` (preenche o vazio); `.stream-controls` usa `justify-content: space-between`; `.sidebar-nav` tem `flex: 1` e empurra conta para o fundo. Ver proposal.md (Why) e `specs/stream-workspace`.

## Goals / Non-Goals

**Goals:**
- Três regiões com tamanho próprio: trilho, palco 16:9, dock agrupado.
- Palco como âncora; dock e sidebar orbitam o palco, não as bordas da tela.

**Non-Goals:**
- Nova paleta, novo logo, novo stack CSS.
- Mudar captura, signaling ou o `.exe`.

## Decisions

### 1. Grid do shell, não space-between
```
.app-shell: 100vw × 100vh
  grid-template-columns: 64px minmax(0, 1fr)
  grid-template-rows: 1fr
.workspace:
  grid-template-rows: minmax(0, 1fr) auto
  place-content: center
.stage-column:
  display: grid; place-items: center; padding definida (não 1fr stretch cego)
.stage-frame:
  width: min(100%, 1280px); aspect-ratio: 16/9; max-height: 100%
.stream-controls:
  display: flex; justify-content: center
  .controls-panel: inline-flex; gap token; glass
```

Alternativa: palco full-bleed + barra full-width. Rejeitada — é o layout atual.

### 2. Sidebar em grupos, não flex:1
Grid da sidebar: `marca | nav | spacer mínimo | conta`. Nav logo abaixo da marca (Stream, Participantes). Conta (dot + menu) no fundo do trilho como **um** grupo, com gap interno de 8px. Tooltips: `title` + atributo/`data-tooltip` visível no hover (CSS `::after`), além de `aria-label`.

Alternativa: labels texto. Rejeitada — o trilho deve continuar estreito.

### 3. Empty state no frame, CTA na dock
Ícone de tela, título (“Pronto para transmitir”), instrução (“Use Iniciar na barra abaixo”). Sem segundo botão. Live: overlay AO VIVO + nome; moldura `box-shadow` neon baixo + `border` roxo.

### 4. Tokens de espaço
`--space-1` 4px … `--space-4` 16px, `--radius` existente, `--glow` já reduzido. Transições 150ms em hover/active. Glass só no painel da dock e no overlay ao vivo (`backdrop-filter` leve).

### 5. Responsivo
≤900px: shell vira `auto 1fr` (trilho horizontal no topo com os mesmos grupos). Palco `width: 100%`; dock continua `inline-flex` centrado — nunca `space-between`.

## Risks / Trade-offs

- [Empty state “cheio” vs compacto] → copy curto, sem partículas; iniciar continua só na dock.
- [16:9 em janela baixa] → `max-height: 100%` + `width: auto` para não cortar a dock.
- [Tooltip CSS vs nativo] → nativo como fallback; CSS para identidade.

## Migration Plan

Só CSS/markup frontend. Deploy EasyPanel no `main`. Rollback = revert.

## Open Questions

Nenhuma que altere spec ou tarefas.
