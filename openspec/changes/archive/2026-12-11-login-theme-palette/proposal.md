# Proposal

## Why

A sala tem uma paleta só. O usuário pediu temas no login: cada pessoa escolhe as cores do próprio cliente antes de entrar.

## What Changes

- Cinco temas, escolhíveis na tela de login (swatches): **Roxo e verde**, **Azul e gelo**, **Preto e vermelho**, **Rosa e amarelo**, **Verde e preto**.
- Padrão: Roxo e verde (paleta VYBE atual).
- A escolha aplica na hora (o login já muda) e segue na sala.
- Cada participante escolhe no **seu** cliente. NÃO sincroniza com os outros.
- Persiste neste navegador, independente de “lembrar nome e token”.
- Fora de escopo: signaling, backend, WebRTC, captura, exe, tema claro, editor de cores livre.

## Capabilities

### New Capabilities

- `theme`: paletas nomeadas, persistência local e aplicação no chrome do cliente.

### Modified Capabilities

- `room-access`: a entrada passa a oferecer o seletor de tema junto de nome e token.

## Impact

Frontend: tokens CSS, `JoinForm`, persistência local, testes. Sem API, Docker ou Electron.
