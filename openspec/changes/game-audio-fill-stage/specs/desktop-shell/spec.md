# Spec Delta

## MODIFIED Requirements

### Requirement: Captura de jogo
O shell SHALL expor captura de janela/tela ao frontend (picker próprio), para jogos em tela cheia composta. Tela cheia exclusiva verdadeira pode não ter quadro para capturar. A concessão de display media SHALL incluir vídeo e o loopback de áudio só do processo da janela escolhida. NÃO SHALL incluir loopback de sistema nem microfone.

#### Scenario: Pedido de display media
- **WHEN** o frontend pede para capturar a tela no Electron
- **THEN** o shell oferece as fontes do sistema em vez do picker genérico do navegador

#### Scenario: Áudio do jogo no desktop
- **WHEN** o usuário escolhe uma janela de jogo no seletor do VYBE
- **THEN** a concessão inclui o áudio daquele processo e não o mix da área de trabalho
