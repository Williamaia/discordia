# Spec Delta

## Purpose

Define a identidade visível do produto VYBE — Screen Stream: nome, logo, paleta, tipografia e superfícies de marca no app e no shell desktop.

## ADDED Requirements

### Requirement: Nome visível VYBE
O produto SHALL apresentar o nome **VYBE** e o subtítulo **SCREEN STREAM** nas superfícies visíveis ao usuário (janela, tela de entrada, sidebar e carregamento). NÃO SHALL exibir a marca Discórdia nessas superfícies.

#### Scenario: Abrir o aplicativo
- **WHEN** o usuário inicia o app desktop ou a tela de entrada
- **THEN** o título e a marca visíveis são VYBE / SCREEN STREAM, sem a palavra Discórdia

#### Scenario: Leitor de tela na entrada
- **WHEN** um leitor de tela anuncia o heading principal da tela de entrada
- **THEN** o nome acessível é “VYBE”

### Requirement: Paleta da marca
A interface SHALL usar a paleta VYBE: preto `#080610`, preto secundário `#110B20`, roxo `#8500FF`, roxo neon `#B44CFF`, verde-limão `#B8FF00`, branco `#FFFFFF`, cinza `#9994AD` e vermelho de encerramento `#F52D58`.

#### Scenario: Botão de parar transmissão
- **WHEN** a transmissão está ativa
- **THEN** o controle de parar usa o vermelho de encerramento da paleta, não o roxo principal

### Requirement: Tipografia urbana e de leitura
O lettering da marca SHALL ter aparência urbana (letras grandes, inclinadas, contorno e profundidade), sem reproduzir o logotipo oficial de Um Maluco no Pedaço. Textos funcionais SHALL usar uma fonte de leitura confortável.

#### Scenario: Marca no palco ocioso
- **WHEN** ninguém está transmitindo
- **THEN** o palco exibe o lettering VYBE com contorno e peso urbano, distinto da fonte dos botões e labels

### Requirement: Logo próprio
O sistema SHALL exibir um logo VYBE próprio (palavra VYBE, símbolo de monitor/tela e coroa complementar) na sidebar, na tela de entrada, na barra de título quando couber, e como ícone do aplicativo desktop. O logo SHALL existir em versão horizontal e versão compacta.

#### Scenario: Sidebar
- **WHEN** o usuário está na sala
- **THEN** a sidebar mostra a versão compacta ou horizontal do logo VYBE, não o mark antigo da Discórdia
