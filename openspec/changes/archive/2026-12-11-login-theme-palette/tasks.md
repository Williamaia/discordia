# Tasks

## 1. Paletas e persistência

- [x] 1.1 Definir os cinco temas em CSS (`data-theme`) com os pares Roxo e verde, Azul e gelo, Preto e vermelho, Rosa e amarelo, Verde e preto, e verificar no teste de tokens que os cinco atributos e os hex do design existem
- [x] 1.2 Persistir e aplicar o tema no boot (`vybe.theme`, padrão `violet-green`); verificar testes de load/save e que o padrão é Roxo e verde sem valor salvo

## 2. Login

- [x] 2.1 Colocar o seletor de cinco swatches no `JoinForm` (abaixo do token), aplicar na hora ao clicar, e verificar testes: os cinco nomes visíveis, clique muda `data-theme`, persistência independente de “lembrar”

## 3. Integração

- [x] 3.1 Rodar `npm test` no frontend e conferir no browser: login com os cinco temas, preview imediato, recarregar mantém a escolha

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- A change `inline-stream-members` pode continuar em paralelo; esta não depende dela.
- Implantar no EasyPanel pelo `main`, no serviço que já existe.
