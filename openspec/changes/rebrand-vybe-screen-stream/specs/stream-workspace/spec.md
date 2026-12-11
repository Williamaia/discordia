# Spec Delta

## Purpose

Define o espaço de trabalho da sala VYBE: sidebar, palco de transmissão, participantes, barra inferior, Configurações e Sobre, sem controles de áudio.

## ADDED Requirements

### Requirement: Sidebar de navegação
A sala SHALL exibir uma sidebar esquerda com logo VYBE, identificação SCREEN STREAM, itens Stream, Participantes, Configurações e Sobre, e um indicador de conexão. O item ativo SHALL ter destaque neon.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra na sala
- **THEN** a sidebar está visível com os quatro itens de menu e o estado de conexão

### Requirement: Palco ocioso
Enquanto ninguém transmite, o palco SHALL ocupar a maior parte da janela, exibir o logo VYBE, um fundo animado discreto, uma mensagem convidando a iniciar e um botão destacado para começar a transmissão. NÃO SHALL mostrar resolução, FPS nem badge AO VIVO.

#### Scenario: Sala sem transmissão
- **WHEN** o usuário está na sala e ninguém compartilha tela
- **THEN** o palco mostra o convite para transmitir e não exibe “AO VIVO”, “1080p” como métrica de stream nem FPS

### Requirement: Palco ao vivo
Com transmissão ativa, o palco SHALL exibir o conteúdo compartilhado em proporção 16:9 (letterbox se necessário), indicador AO VIVO, identificação 1080p e controle de tela cheia. O vídeo SHALL preservar a proporção original do conteúdo capturado.

#### Scenario: Transmissão ativa
- **WHEN** há um compartilhamento ativo
- **THEN** o palco mostra o vídeo, o indicador AO VIVO e 1080p, e oferece tela cheia

#### Scenario: Tela cheia
- **WHEN** o usuário aciona tela cheia e o ambiente permite
- **THEN** o palco entra em tela cheia

#### Scenario: Tela cheia recusada
- **WHEN** o usuário aciona tela cheia e o ambiente bloqueia
- **THEN** o sistema informa a falha em português

### Requirement: Painel de participantes
O painel SHALL listar a quantidade de participantes, avatar, nome, status online e identificação do proprietário da sala (quem está compartilhando, quando houver transmissão). NÃO SHALL mostrar atividade de voz, mute ou microfone.

#### Scenario: Lista na sala
- **WHEN** há um ou mais participantes na sala
- **THEN** cada um aparece com nome, avatar e status online, sem ícone de microfone

### Requirement: Barra inferior sem áudio
A barra inferior SHALL mostrar status da conexão, nome da sala, estado da transmissão, identificação fixa 1080p, botão iniciar/parar transmissão e botão de tela cheia. NÃO SHALL oferecer volume, mute, ensurdecer, seletor de microfone nem qualidade de vídeo.

#### Scenario: Controles da sala
- **WHEN** o usuário está na sala
- **THEN** a barra inferior contém iniciar/parar e 1080p fixo, e não contém controles de áudio nem seletor 720p

### Requirement: Configurações só de app e tela
A vista Configurações SHALL oferecer apenas opções da aplicação e do compartilhamento de tela. NÃO SHALL listar dispositivos, volume ou captura de áudio.

#### Scenario: Abrir Configurações
- **WHEN** o usuário abre Configurações
- **THEN** não há seção de áudio

### Requirement: Sobre
A vista Sobre SHALL identificar o produto como VYBE — Screen Stream e NÃO SHALL usar a marca Discórdia.

#### Scenario: Abrir Sobre
- **WHEN** o usuário abre Sobre
- **THEN** o texto apresenta VYBE — Screen Stream
