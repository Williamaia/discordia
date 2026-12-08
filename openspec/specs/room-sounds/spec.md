# room-sounds

## Purpose
Define os sons da sala: entrar, sair, começar/parar share, e o botão de brincadeira ouvido por todos.

## Requirements

### Requirement: Som ao entrar
O cliente SHALL tocar o som de entrada assim que a sala abrir para o usuário, e também quando outra pessoa entrar. NÃO SHALL esperar a mídia WebRTC/LiveKit terminar de conectar.

#### Scenario: Usuário entra
- **WHEN** o servidor confirma JOINED
- **THEN** o som de entrada toca na hora, sem esperar o SFU ou a malha

#### Scenario: Outra pessoa entra
- **WHEN** o cliente recebe USER_JOINED de um participante novo
- **THEN** o som de entrada toca

### Requirement: Som ao sair
Quem clica em desconectar SHALL ouvir o som de saída na hora. Quem permanece SHALL ouvir o som de saída assim que a outra pessoa sair.

#### Scenario: Hangup
- **WHEN** o usuário clica em desconectar estando na sala
- **THEN** o som de saída toca antes da tela voltar ao login

#### Scenario: Outra pessoa sai
- **WHEN** o cliente recebe USER_LEFT de outro participante
- **THEN** o som de saída toca imediatamente

### Requirement: Sons de compartilhamento
O cliente SHALL tocar o som de início de stream quando alguém começa a compartilhar, e o de parada quando o share acaba.

#### Scenario: Share inicia e para
- **WHEN** chega SCREEN_SHARE_STARTED ou SCREEN_SHARE_STOPPED na sala
- **THEN** o som correspondente toca para quem está na sala e não está ensurdecido

### Requirement: Soundboard para a sala inteira
O botão de cifra (ícone de notas musicais) SHALL enviar o clipe “strima aí vei” a todos os clientes da sala, mesmo com o microfone desligado. Quem está ensurdecido NÃO SHALL ouvir. O servidor SHALL limitar a repetição a cerca de 2,5 segundos por pessoa.

#### Scenario: Clique no botão
- **WHEN** um participante clica no botão de cifra
- **THEN** todos os outros (e o autor, se não estiver ensurdecido) ouvem o clipe no próprio cliente
