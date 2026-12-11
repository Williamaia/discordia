# theme Specification

## Purpose

Define temas de cor do cliente VYBE: paletas nomeadas, persistência local e aplicação imediata no chrome.

## Requirements

### Requirement: Cinco paletas nomeadas
O cliente SHALL oferecer exatamente cinco temas: Roxo e verde, Azul e gelo, Preto e vermelho, Rosa e amarelo, Verde e preto. O padrão SHALL ser Roxo e verde.

#### Scenario: Paletas disponíveis
- **WHEN** o usuário abre o seletor de tema
- **THEN** vê as cinco paletas nomeadas, e só essas

#### Scenario: Padrão
- **WHEN** o usuário nunca escolheu um tema neste navegador
- **THEN** o chrome usa Roxo e verde

### Requirement: Tema local ao cliente
O tema SHALL aplicar só neste cliente (login e sala). NÃO SHALL ser enviado na sinalização nem alterar a tela de outro participante.

#### Scenario: Dois clientes
- **WHEN** dois participantes escolhem temas diferentes
- **THEN** cada um vê o próprio tema; a escolha de um NÃO muda a tela do outro

### Requirement: Persistência local
A escolha SHALL persistir neste navegador até o usuário escolher outro tema. NÃO SHALL depender de “lembrar nome e token”.

#### Scenario: Recarregar
- **WHEN** o usuário escolhe um tema e recarrega a página
- **THEN** o mesmo tema continua aplicado
