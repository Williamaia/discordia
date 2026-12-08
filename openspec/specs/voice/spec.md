# voice

## Purpose
Define como a voz chega aos participantes: SFU LiveKit quando configurado, malha WebRTC como fallback, microfone opcional.

## Requirements

### Requirement: SFU quando LiveKit está configurado
Se o servidor tiver URL, chave e segredo do LiveKit, o JOINED SHALL incluir URL e token LiveKit. O cliente SHALL publicar e assinar áudio (e tela) nesse SFU.

#### Scenario: LiveKit disponível
- **WHEN** o usuário entra e o backend está com LiveKit configurado
- **THEN** o cliente conecta ao SFU e a voz dos outros chega sem uma conexão WebRTC por par

### Requirement: Fallback para malha
Se o LiveKit não estiver configurado ou a conexão ao SFU falhar, o cliente SHALL usar malha WebRTC ponto a ponto.

#### Scenario: LiveKit indisponível
- **WHEN** o cliente não recebe credenciais LiveKit ou a conexão ao SFU falha
- **THEN** o cliente estabelece conexões WebRTC com os demais participantes da sala

### Requirement: Microfone opcional
O usuário SHALL poder entrar sem microfone, só ouvindo, e ligar uma entrada de áudio depois se aparecer.

#### Scenario: Sem microfone
- **WHEN** não há dispositivo de entrada de áudio no momento da entrada
- **THEN** o usuário entra na sala em modo somente ouvir e pode escolher uma entrada depois

### Requirement: Silenciar e ensurdecer
O usuário SHALL poder silenciar o próprio microfone e ensurdecer (mutar a saída de voz e os sons da sala).

#### Scenario: Ensurdecer
- **WHEN** o usuário ativa ensurdecer
- **THEN** ele deixa de ouvir a voz dos outros e os sons de sala (entrar, sair, share, soundboard)
