# Design

## Context

Hoje a sala é um `app-shell` 220px + palco: `JoinForm` com `ParticleField` e lettering `clamp(2.4rem, 6vw, 4.4rem)`; `Sidebar` com logo horizontal, quatro rotas e `ConnectionStatus`; `StreamPreview` ocioso com logo + slogan + botão; `StreamControls` com nome da sala, “Pronto para transmitir”, pílula 1080p e outro iniciar. `SettingsView` e `AboutView` trocam o palco por páginas quase vazias. Ver proposal.md (Why) e os deltas em `specs/`.

## Goals / Non-Goals

**Goals:**
- Uma hierarquia visual: palco primeiro, chrome fino.
- Cada fato (conexão, 1080p, nome da sala, iniciar) num lugar só.
- Marca VYBE reconhecível sem ocupar o workspace.

**Non-Goals:**
- Novo layout mobile-first, redesign de paleta, novo logo.
- Mudar captura, signaling ou o `.exe`.

## Decisions

### 1. Trilho estreito em vez de sidebar larga
A coluna esquerda passa a ~64px: mark 32px, ícones Stream e Participantes, ponto de conexão, botão de menu. Labels em `title`/`aria-label`.

Alternativa: sidebar 180px com texto. Rejeitada — continua ocupando o palco.

### 2. Menu da conta no lugar de Configurações e Sobre
Um `AccountMenu` (popover) no trilho: Sobre (uma linha), Esquecer credenciais se houver, Sair. `RoomView` fica `'stream' | 'participants'`. Remover as rotas `settings` e `about`.

Alternativa: manter as páginas. Rejeitada — são o excesso de informação.

### 3. Palco ocioso vazio
Sem `ParticleField`, graffiti, logo ou CTA no palco. Iniciar/parar só em `StreamControls`. Overlay ao vivo: ponto + “AO VIVO” + nome; 1080p só na barra; tela cheia só na barra.

Alternativa: CTA gigante no palco. Rejeitada — duplica o botão da barra.

### 4. Entrada quieta
Tirar `ParticleField` e `graffiti-drift`. Logo horizontal com `--vybe-word` ~1.8rem (inclinação residual). Sem h2/subtítulo. Cartão sem glow forte.

### 5. CSS, não tokens novos
Reduzir glow, skew e padding em `styles.css` / `tokens.css`. Paleta intacta. `ParticleField` pode ficar morto ou ser apagado se nenhum uso restar.

## Risks / Trade-offs

- [Trilho só com ícones] → `title` + `aria-label` em cada item; ativo por fundo, não glow.
- [Sair escondido no menu] → item Sair no topo do popover, botão stop.
- [Validate de `stream-workspace`/`branding` sem spec em `openspec/specs/`] → deltas alinhados aos nomes da change `rebrand-vybe-screen-stream`; arquivar o rebrand antes se o CLI exigir.

## Migration Plan

Só frontend. Deploy EasyPanel no `main` como hoje. Rollback = revert do commit da UI. Sem migração de dados.

## Open Questions

Nenhuma que altere spec ou tarefas.
