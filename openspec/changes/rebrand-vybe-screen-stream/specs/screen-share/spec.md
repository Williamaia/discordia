# Spec Delta

## ADDED Requirements

### Requirement: Streams somente de vídeo
Os streams de compartilhamento SHALL conter exclusivamente faixas de vídeo. NÃO SHALL incluir áudio de microfone, de sistema, de jogo ou de aba.

#### Scenario: Iniciar transmissão
- **WHEN** o usuário inicia o compartilhamento
- **THEN** o MediaStream publicado não tem faixas de áudio

### Requirement: Falha e encerramento da captura
Se a captura falhar, a tela compartilhada for encerrada ou a conexão cair, o sistema SHALL informar o estado em português e SHALL permitir nova tentativa. Encerrar o share NÃO SHALL impedir o próximo início.

#### Scenario: Usuário encerra a janela capturada
- **WHEN** a faixa de vídeo termina porque a fonte foi fechada
- **THEN** a transmissão para, o palco volta ao estado ocioso e o usuário pode iniciar de novo

#### Scenario: Perda de conexão
- **WHEN** a conexão com a sala cai durante uma transmissão
- **THEN** o sistema encerra o share local, informa a perda de conexão e libera a vaga conforme room-access

### Requirement: Encode proporcional até 1080p
Se a fonte nativa for maior que 1920×1080, o envio SHALL limitar a Full HD sem distorcer a proporção original.

#### Scenario: Captura maior que Full HD
- **WHEN** a fonte nativa é maior que 1920×1080
- **THEN** o envio limita a 1080p mantendo a proporção original

### Requirement: Erro de compartilhamento em linguagem do produto
Se o compartilhamento falhar por motivo diferente de o usuário cancelar o seletor, o sistema SHALL mostrar uma mensagem em português. O banner NÃO SHALL exibir texto nativo de exceção do navegador.

#### Scenario: Falha ao abrir o seletor
- **WHEN** o usuário pede para compartilhar e o ambiente recusa a captura por erro técnico
- **THEN** o banner descreve a falha em português e oferece fechar o alerta

#### Scenario: Usuário cancela o seletor
- **WHEN** o usuário abre o seletor e cancela
- **THEN** o sistema usa a mensagem de compartilhamento cancelado, não uma exception crua

## MODIFIED Requirements

### Requirement: Qualidade máxima 1080p
A transmissão SHALL ser fixa em 1920×1080 (Full HD, 16:9). NÃO SHALL existir seletor de resolução nem opções 720p ou 4K. A interface SHALL identificar a qualidade apenas como 1080p. A taxa de quadros SHALL respeitar a capacidade já existente da malha ou do SFU, sem prometer FPS não validado. Conteúdo capturado com outra proporção SHALL ser redimensionado proporcionalmente, sem distorção.

#### Scenario: Abrir o seletor
- **WHEN** o usuário abre os controles da transmissão
- **THEN** não há escolha de 720p nem de 4K; a qualidade exibida é 1080p

### Requirement: Um transmissor
Só uma pessoa SHALL compartilhar tela na sala. Quem chega no meio SHALL passar a ver o compartilhamento já ativo, somente o vídeo.

#### Scenario: Quem entra no meio da transmissão
- **WHEN** um novo participante entra enquanto alguém já compartilha
- **THEN** esse participante vê o vídeo sem o transmissor precisar parar e recomeçar, e não recebe áudio da tela

### Requirement: Captura no desktop
No app Electron, o usuário SHALL escolher janela, tela ou jogo pelo seletor do VYBE. A captura SHALL ser só de vídeo.

#### Scenario: Compartilhar um jogo
- **WHEN** o usuário escolhe um jogo no seletor desktop
- **THEN** os outros veem essa janela e não ouvem áudio do jogo nem da sala
