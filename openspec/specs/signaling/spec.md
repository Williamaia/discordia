# signaling

## Purpose
Define o canal de sinalização da sala: o backend troca mensagens de presença e WebRTC, sem transportar áudio ou vídeo.

## Requirements

### Requirement: Sinalização por WebSocket
O cliente SHALL conectar-se ao servidor por WebSocket para entrar, sair, negociar mídia e receber eventos da sala.

#### Scenario: Cliente entra
- **WHEN** a conexão WebSocket abre e o cliente envia JOIN com nome e token válidos
- **THEN** o servidor responde JOINED com a lista de participantes e envia USER_JOINED aos demais

### Requirement: Backend não transporta mídia
O servidor de sinalização SHALL NÃO receber nem reenviar faixas de áudio ou vídeo. Mídia vai entre clientes (malha) ou pelo SFU.

#### Scenario: Oferta WebRTC
- **WHEN** um cliente envia OFFER, ANSWER ou ICE_CANDIDATE destinado a outro participante
- **THEN** o servidor apenas retransmite a mensagem ao destinatário

### Requirement: Um compartilhamento de tela por vez
O servidor SHALL arbitrar o compartilhamento de tela para que no máximo uma pessoa compartilhe ao mesmo tempo.

#### Scenario: Segunda pessoa tenta compartilhar
- **WHEN** já existe um compartilhamento ativo e outro participante pede para iniciar
- **THEN** o servidor recusa e informa que outra pessoa já está compartilhando
