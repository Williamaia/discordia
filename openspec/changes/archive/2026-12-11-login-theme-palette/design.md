# Design

## Context

Hoje `:root` mapeia `--accent` / `--accent-2` / fundos para a paleta VYBE (roxo + lima). `JoinForm` não tem seletor. Persistência é só nome/token em `credentials.ts`. Ver proposal.md (Why).

## Goals / Non-Goals

**Goals:**
- Remapear tokens de chrome via atributo de tema no documento.
- Cinco pares visíveis no login; preview imediato; persistir localmente.

**Non-Goals:**
- Sincronizar tema na sala, tema claro, color picker, mudar o SVG da marca.

## Decisions

### 1. `data-theme` no `documentElement`
Cinco valores: `violet-green` (padrão), `blue-ice`, `black-red`, `pink-yellow`, `green-black`. Cada um redefine `--vybe-purple`, `--vybe-neon`, `--glow`, `--bg-*`, `--accent`, `--line`. `--vybe-stop` só muda em Preto e vermelho (o vermelho já é o par).

Alternativa: classes soltas por componente. Rejeitada — o chrome já usa tokens.

### 2. Pares (accent / accent-2)

| Tema | Accent | Accent-2 |
|---|---|---|
| Roxo e verde | `#8500ff` | `#b8ff00` |
| Azul e gelo | `#2f6bff` | `#d7f3ff` |
| Preto e vermelho | `#141414` (chrome) / `#f52d58` | `#f52d58` |
| Rosa e amarelo | `#ff4f9a` | `#ffe14a` |
| Verde e preto | `#1ed760` | `#080610` |

Fundos permanecem escuros em todos (preto/quase-preto). O segundo tom entra em neon, hover, “Você”, conexão.

### 3. Persistência à parte do token
Chave `vybe.theme` no `localStorage`. Independente de `discordia.credentials`. Aplicar o mais cedo possível no boot do React (e no join, no clique).

### 4. UI no login
Faixa de 5 swatches (dois pontos de cor + nome curto), `aria-pressed` no ativo. Compacta, abaixo do token, acima de “lembrar”. Sem dropdown.

## Risks / Trade-offs

- [Preto e vermelho vs botão Sair] → Sair usa `--vybe-stop`; neste tema o stop é o vermelho do par, ainda contrastado no fundo preto.
- [Verde e preto pouco “verde” no fundo] → accent verde nos botões, moldura e glow; fundo continua preto.
- [Hex rígido] → gravado no design; ajuste fino de contraste na implementação, sem mudar os nomes.

## Migration Plan

Só frontend. Deploy EasyPanel no `main`. Rollback = revert.

## Open Questions

Nenhuma que altere spec ou tarefas.
