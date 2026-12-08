# desktop-shell

## Purpose
Define o app Windows: um shell Electron que abre a Discórdia de produção e habilita captura de jogo.

## Requirements

### Requirement: Shell carrega a web app
O executável desktop SHALL abrir a URL de produção da Discórdia (ou `DISCORDIA_URL` se definida). Alterações de frontend em produção valem ao reabrir o app, sem gerar um .exe novo.

#### Scenario: Abrir o app
- **WHEN** o usuário inicia o `.exe`
- **THEN** a janela carrega a mesma Discórdia servida no EasyPanel

### Requirement: Captura de jogo
O shell SHALL expor captura de janela/tela ao frontend (picker próprio), para jogos em tela cheia composta. Tela cheia exclusiva verdadeira pode não ter quadro para capturar.

#### Scenario: Pedido de display media
- **WHEN** o frontend pede para capturar a tela no Electron
- **THEN** o shell oferece as fontes do sistema em vez do picker genérico do navegador
