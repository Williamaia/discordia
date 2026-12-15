# Spec Delta

## ADDED Requirements

### Requirement: Sem microfone no VYBE
O cliente NÃO SHALL pedir, publicar nem reproduzir microfone. A voz da sala permanece no Discord.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra no VYBE
- **THEN** o cliente não chama captura de microfone e não mostra controles de voz

## MODIFIED Requirements

### Requirement: SFU quando LiveKit está configurado
Se o servidor tiver URL, chave e segredo do LiveKit, o JOINED SHALL incluir URL e token LiveKit. O cliente SHALL publicar e assinar o vídeo de tela e o áudio de tela nesse SFU. NÃO SHALL publicar nem assinar microfone.

#### Scenario: LiveKit disponível
- **WHEN** o usuário entra e o backend está com LiveKit configurado
- **THEN** o cliente conecta ao SFU, o vídeo e o áudio de tela dos outros chegam sem uma conexão WebRTC por par, e não há faixa de microfone

### Requirement: Fallback para malha
Se o LiveKit não estiver configurado ou a conexão ao SFU falhar, o cliente SHALL usar malha WebRTC ponto a ponto para vídeo e áudio de tela, sem microfone.

#### Scenario: LiveKit indisponível
- **WHEN** o cliente não recebe credenciais LiveKit ou a conexão ao SFU falha
- **THEN** o cliente estabelece conexões WebRTC com os demais participantes da sala e envia e recebe só as faixas da tela compartilhada

### Requirement: Microfone opcional
O usuário SHALL entrar no VYBE sem microfone. O VYBE NÃO SHALL oferecer ligar uma entrada de áudio depois.

#### Scenario: Sem microfone
- **WHEN** o usuário entra na sala
- **THEN** não há pedido de microfone nem modo somente ouvir do VYBE
