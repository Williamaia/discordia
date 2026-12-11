# Spec Delta

## ADDED Requirements

### Requirement: Identidade visível do shell
O executável desktop SHALL usar o nome de produto **VYBE**, título de janela **VYBE — Screen Stream** e o ícone da marca VYBE. NÃO SHALL mostrar Discórdia no título, no ícone visível nem no instalador NSIS quando o productName for o nome exibido. O `appId` técnico e a URL carregada NÃO SHALL mudar nesta change.

#### Scenario: Abrir o .exe
- **WHEN** o usuário inicia o aplicativo Windows
- **THEN** a janela se chama VYBE — Screen Stream e usa o ícone VYBE

## MODIFIED Requirements

### Requirement: Shell carrega a web app
O executável desktop SHALL abrir a URL de produção já configurada (ou `DISCORDIA_URL` se definida). Alterações de frontend em produção valem ao reabrir o app, sem gerar um .exe novo.

#### Scenario: Abrir o app
- **WHEN** o usuário inicia o `.exe`
- **THEN** a janela carrega a mesma web app servida no EasyPanel, com a identidade visível VYBE

### Requirement: Captura de jogo
O shell SHALL expor captura de janela/tela ao frontend (picker próprio), para jogos em tela cheia composta. Tela cheia exclusiva verdadeira pode não ter quadro para capturar. A concessão de display media SHALL incluir apenas vídeo, sem loopback de áudio de processo ou de sistema.

#### Scenario: Pedido de display media
- **WHEN** o frontend pede para capturar a tela no Electron
- **THEN** o shell oferece as fontes do sistema em vez do picker genérico do navegador e entrega só a faixa de vídeo
