# Spec Delta

## ADDED Requirements

### Requirement: Áudio da janela compartilhada
O stream de compartilhamento SHALL incluir a faixa de áudio da janela, aba ou jogo escolhidos, quando o ambiente entregar esse áudio. NÃO SHALL incluir microfone nem mix da área de trabalho.

#### Scenario: Iniciar transmissão de um jogo
- **WHEN** o usuário inicia o compartilhamento de um jogo ou app
- **THEN** o MediaStream publicado tem vídeo e, se o SO permitir, áudio só dessa superfície

#### Scenario: Ambiente sem áudio de janela
- **WHEN** o ambiente não entrega áudio da superfície escolhida
- **THEN** a transmissão segue só com vídeo e não mistura áudio de outras apps

### Requirement: Quem assiste ouve o jogo
Quem não está transmitindo SHALL reproduzir o áudio da tela automaticamente. O transmissor NÃO SHALL ouvir esse áudio de volta no VYBE.

#### Scenario: Assistir a stream
- **WHEN** outra pessoa está compartilhando com áudio de jogo
- **THEN** o espectador ouve o jogo no VYBE sem ação extra

#### Scenario: Transmitir
- **WHEN** o usuário local está compartilhando
- **THEN** o VYBE não reproduz o áudio da própria captura

## MODIFIED Requirements

### Requirement: Um transmissor
Só uma pessoa SHALL compartilhar tela na sala. Quem chega no meio SHALL passar a ver o compartilhamento já ativo e a ouvir o áudio da tela, se a captura o incluir.

#### Scenario: Quem entra no meio da transmissão
- **WHEN** um novo participante entra enquanto alguém já compartilha
- **THEN** esse participante vê o vídeo e ouve o áudio do jogo, sem o transmissor precisar parar e recomeçar, e sem eco da voz do Discord

### Requirement: Captura no desktop
No app Electron, o usuário SHALL escolher janela ou jogo pelo seletor do VYBE. O áudio compartilhado SHALL ser só o do processo da janela escolhida, não o áudio da call Discord nem o mix do sistema.

#### Scenario: Compartilhar um jogo
- **WHEN** o usuário escolhe um jogo no seletor desktop
- **THEN** os outros veem essa janela e ouvem o áudio do jogo, sem eco da voz da call
