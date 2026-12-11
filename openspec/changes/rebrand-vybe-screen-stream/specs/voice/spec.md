# Spec Delta

## MODIFIED Requirements

### Requirement: SFU quando LiveKit está configurado
Se o servidor tiver URL, chave e segredo do LiveKit, o JOINED SHALL incluir URL e token LiveKit. O cliente SHALL publicar e assinar apenas o vídeo de tela nesse SFU. NÃO SHALL publicar nem assinar faixas de áudio.

#### Scenario: LiveKit disponível
- **WHEN** o usuário entra e o backend está com LiveKit configurado
- **THEN** o cliente conecta ao SFU e o vídeo de tela dos outros chega sem uma conexão WebRTC por par, sem faixa de áudio

### Requirement: Fallback para malha
Se o LiveKit não estiver configurado ou a conexão ao SFU falhar, o cliente SHALL usar malha WebRTC ponto a ponto somente para o vídeo de tela.

#### Scenario: LiveKit indisponível
- **WHEN** o cliente não recebe credenciais LiveKit ou a conexão ao SFU falha
- **THEN** o cliente estabelece conexões WebRTC com os demais participantes da sala e não envia nem recebe áudio

## REMOVED Requirements

### Requirement: Microfone opcional
**Reason**: O VYBE é só compartilhamento de tela; entrada na sala não usa microfone.
**Migration**: Remover getUserMedia de áudio, modo somente ouvir e seletor de entrada. O usuário entra direto na sala após nome e token.

### Requirement: Silenciar e ensurdecer
**Reason**: Não há voz nem sons de sala para silenciar.
**Migration**: Remover mute, ensurdecer, volume e indicadores de fala da interface e do cliente de mídia.
