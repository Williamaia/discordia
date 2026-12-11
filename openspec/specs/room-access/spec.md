# room-access

## Purpose
Controla quem entra na sala única da Discórdia: nome, token e limite de vagas, sem cadastro.

## Requirements

### Requirement: Entrada com nome e token
O sistema SHALL exigir um nome de exibição e um token válido para entrar na sala. Não SHALL existir cadastro, senha de conta ou listagem pública de tokens no cliente.

#### Scenario: Token válido e sala com vaga
- **WHEN** o usuário envia um nome e um token ativo, e a sala ainda tem vaga
- **THEN** o sistema admite o usuário e o inclui na lista de participantes

#### Scenario: Token inválido
- **WHEN** o usuário envia um token que não está ativo
- **THEN** o sistema recusa a entrada e informa que o token é inválido

### Requirement: Limite de 15 pessoas
A sala SHALL aceitar no máximo 15 participantes simultâneos (configurável por `ROOM_MAX_USERS`, padrão 15).

#### Scenario: Sala cheia
- **WHEN** já existem 15 pessoas na sala e outro usuário tenta entrar com token válido
- **THEN** o sistema recusa a entrada e informa que a sala está cheia

### Requirement: Saída libera vaga
Quando um participante sai ou perde a conexão, o sistema SHALL remover essa pessoa da sala e liberar a vaga.

#### Scenario: Participante desconecta
- **WHEN** um participante envia saída ou fecha a conexão
- **THEN** os demais recebem o aviso de saída e a contagem de vagas diminui

### Requirement: Seletor de tema na entrada
A tela de entrada SHALL mostrar as cinco paletas (Roxo e verde, Azul e gelo, Preto e vermelho, Rosa e amarelo, Verde e preto) junto de nome, token e Entrar. Escolher um tema SHALL aplicar as cores imediatamente, ainda no login, sem precisar entrar na sala.

#### Scenario: Abrir a entrada
- **WHEN** o usuário vê o formulário de join
- **THEN** há marca, nome, token, seletor das cinco paletas e Entrar

#### Scenario: Escolher no login
- **WHEN** o usuário seleciona um tema na entrada
- **THEN** o chrome da tela de login passa a usar esse tema na hora

