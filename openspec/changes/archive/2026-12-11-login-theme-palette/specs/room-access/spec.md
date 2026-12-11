# Spec Delta

## ADDED Requirements

### Requirement: Seletor de tema na entrada
A tela de entrada SHALL mostrar as cinco paletas (Roxo e verde, Azul e gelo, Preto e vermelho, Rosa e amarelo, Verde e preto) junto de nome, token e Entrar. Escolher um tema SHALL aplicar as cores imediatamente, ainda no login, sem precisar entrar na sala.

#### Scenario: Abrir a entrada
- **WHEN** o usuário vê o formulário de join
- **THEN** há marca, nome, token, seletor das cinco paletas e Entrar

#### Scenario: Escolher no login
- **WHEN** o usuário seleciona um tema na entrada
- **THEN** o chrome da tela de login passa a usar esse tema na hora
