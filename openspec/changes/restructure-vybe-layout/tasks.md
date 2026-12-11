# Tasks

## 1. Shell e tokens

- [x] 1.1 Definir tokens de espaço e transição em `tokens.css` e verificar no teste de tokens que `--space-1`…`--space-4` e a transição de 150ms existem
- [x] 1.2 Reestruturar `.app-shell` / `.workspace` / `.stage-column` para `100vw × 100vh` com palco centrado 16:9 (`min(100%, 1280px)`, `max-height: 100%`) e verificar no CSS que não há `space-between` na dock nem `height: 100%` no `.stage-card`

## 2. Palco e dock

- [x] 2.1 Moldura neon no palco e empty state com ícone, título e instrução (sem segundo Iniciar); verificar testes de `StreamPreview`: idle tem título, live tem AO VIVO sem 1080p
- [x] 2.2 Agrupar nome, 1080p, tela cheia e iniciar/parar num painel `inline-flex` centrado; verificar teste da barra: os quatro controles no mesmo `controls-panel` e ausência de áudio/720p

## 3. Sidebar e integração

- [x] 3.1 Agrupar nav vs conta na sidebar, tooltips visíveis, e verificar testes: `nav-stream`/`nav-participants` com `aria-label` e `title`, sem `nav-settings`
- [x] 3.2 Rodar `npm test` no frontend e conferir join + sala no browser (palco 16:9, dock agrupada, empty state)

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Implantar no EasyPanel pelo `main`, no serviço que já existe.
