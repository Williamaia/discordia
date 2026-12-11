# Design

## Context

A lista usa `background: rgba(17, 11, 32, 0.72)` (vidro roxo). A dock mistura `.room-name-input`, `.quality-pill`, `.icon-btn`, `.btn.primary` e `.leave-btn`. Fica abaixo do palco, sempre visível. Ver proposal.md (Why).

## Goals / Non-Goals

**Goals:**
- Superfícies da sala em tokens (`--bg-panel`, `--line`, `--accent`).
- Overlay no palco, hover/foco, grupos de ícones iguais + hang-up.

**Non-Goals:**
- Botões Discord extras. Copiar a paleta preta da foto 2 no tema Roxo e verde.

## Decisions

### 1. Overlay no `.stage-card`
`StreamControls` passa a ser filho visual do palco (base absoluta). Hover/`:focus-within` no `.stage-card` revela com opacidade e `pointer-events`. Sem hover: `opacity: 0`. Toque: classe `is-revealed` no primeiro tap.

Alternativa: footer abaixo do palco que some. Rejeitada — a foto 2 é overlay no conteúdo.

### 2. Grupos iguais, hang-up à parte
Três pílulas escuras (`--bg-elevated` + blur), ícones ~40px, mesmo raio:

1. Nome da sala (campo compacto no mesmo chrome)
2. 1080p + tela cheia + iniciar/parar (ícones, tooltip; Iniciar/Parar sem gradiente)
3. Sair (vermelho `--vybe-stop`)

Sem `btn.primary` na dock.

### 3. Tema na lista
`.participants-panel` e vidro usam `color-mix` de `--vybe-black-2` / `--accent`, não `#110b20` cru. Avatares sem paleta só-roxa: tons do tema + neutros.

### 4. Acessibilidade
Foco Tab no palco revela o overlay. Botões com `aria-label` / `title`. Prefers-reduced-motion: overlay sem fade.

## Risks / Trade-offs

- [Controles “sumidos”] → hover no palco inteiro, não só a faixa inferior; foco de teclado revela.
- [Toque] → tap no palco revela; segundo tap nas ações.
- [1080p como ícone] → pílula de texto curta no mesmo grupo, mesma altura dos ícones.

## Migration Plan

Só frontend. Deploy EasyPanel no `main`. Rollback = revert.

## Open Questions

Nenhuma que altere spec ou tarefas.
