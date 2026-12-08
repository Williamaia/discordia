# screen-share

## Purpose
Define o compartilhamento de tela ou jogo: um transmissor por vez, qualidade máxima 1080p, e captura de jogo no app desktop.

## Requirements

### Requirement: Qualidade máxima 1080p
O seletor de qualidade SHALL oferecer apenas 720p e 1080p. O padrão SHALL ser 1080p. 1440p e 4K NÃO SHALL estar disponíveis.

#### Scenario: Abrir o seletor
- **WHEN** o usuário abre a qualidade do compartilhamento
- **THEN** as únicas opções são 720p e 1080p

### Requirement: Um transmissor
Só uma pessoa SHALL compartilhar tela na sala. Quem chega no meio SHALL passar a ver o compartilhamento já ativo.

#### Scenario: Quem entra no meio da transmissão
- **WHEN** um novo participante entra enquanto alguém já compartilha
- **THEN** esse participante vê o vídeo (e o áudio da tela, se houver) sem o transmissor precisar parar e recomeçar

### Requirement: Captura no desktop
No app Electron, o usuário SHALL escolher janela ou jogo pelo seletor da Discórdia. O áudio compartilhado SHALL ser só o do jogo/app escolhido, não o áudio da call.

#### Scenario: Compartilhar um jogo
- **WHEN** o usuário escolhe um jogo no seletor desktop
- **THEN** os outros veem essa janela e ouvem o áudio do jogo, sem eco da voz da sala
