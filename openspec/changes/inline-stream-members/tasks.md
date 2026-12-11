# Tasks

## 1. Vista única e sidebar

- [x] 1.1 Remover estado `view` / `RoomView` em `App` e os itens Stream e Participantes da `Sidebar`; verificar nos testes que `nav-stream` e `nav-participants` não existem e que mark + conta permanecem
- [x] 1.2 Renderizar `Participants` sempre ao lado de `StreamPreview` (sem `stage-column.is-hidden`); verificar que palco e lista aparecem juntos na sala

## 2. Lista compacta no palco

- [x] 2.1 Estilizar a lista como coluna ~220px (linhas compactas, “Na sala (n)”, glass VYBE, sem cards largos, sem chrome Discord); verificar teste de `Participants`: nomes, online, coroa de quem transmite, sem microfone, palco visível no mesmo documento
- [x] 2.2 Layout estreito (faixa abaixo do palco ≤900px) e confirmar que tela cheia do `.stage-card` esconde a lista; verificar CSS/media query e teste de fullscreen existente
- [ ] 2.3 Colocar Sair da sala no painel de controles (um clique, destaque de parada) e tirá-lo do menu da conta; verificar testes: `leave-button` no `controls-panel`, clique chama `onLeave`, menu da conta sem Sair

## 3. Integração

- [ ] 3.1 Rodar `npm test` no frontend e conferir no browser: uma tela, lista à direita, sidebar sem abas, palco 16:9, Sair visível na barra

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Implantar no EasyPanel pelo `main`, no serviço que já existe.
