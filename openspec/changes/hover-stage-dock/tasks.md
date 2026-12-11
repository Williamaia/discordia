# Tasks

## 1. Tema na sala

- [x] 1.1 Trocar vidro/lista/bordas hardcoded por tokens do tema e verificar que, com `data-theme="blue-ice"`, o painel de participantes não usa o preenchimento roxo `#110b20` / `rgba(17, 11, 32`

## 2. Overlay unificado

- [x] 2.1 Reorganizar a dock em grupos de ícones iguais + hang-up vermelho (nome, 1080p, tela cheia, iniciar/parar, sair), sem gradiente/pílula/ícone misturados; verificar teste da barra: os cinco controles no overlay, sem mic
- [x] 2.2 Colocar o overlay na base do palco, visível só em hover/foco (e tap no toque); verificar teste: sem hover o overlay não está visível, com hover/foco aparece

## 3. Integração

- [x] 3.1 Rodar `npm test` no frontend e conferir no browser: Azul e gelo na lista, palco limpo, hover mostra a barra unificada

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Implantar no EasyPanel pelo `main`, no serviço que já existe.
