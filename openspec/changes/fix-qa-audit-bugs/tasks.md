# Tasks

## 1. Join: token e marca

- [x] 1.1 Mascarar o token por padrão (`type="password"`) e adicionar botão Mostrar/Ocultar no `JoinForm`; verificar no teste que o input começa como password e o clique revela o valor
- [x] 1.2 Colocar `aria-label="Discórdia"` no `h1` do wordmark; verificar no teste que o heading tem nome acessível “Discórdia”
- [x] 1.3 Confirmar visualmente no app de dev: placeholder e colar token continuam funcionando, valor mascarado até revelar

## 2. Captura: controller e mensagens

- [x] 2.1 Em `acquireDisplayMedia`, criar um `CaptureController` novo na primeira chamada e outro no fallback; verificar com teste unitário (ou mock de `getDisplayMedia`) que as duas invocações não recebem o mesmo objeto
- [x] 2.2 Mapear falhas de share (exceto `NotAllowedError`) para mensagem fixa em português em `App`; verificar no teste que `e.message` em inglês não aparece no banner
- [ ] 2.3 No browser, clicar Compartilhar duas vezes após um erro técnico (sem concluir o picker) e confirmar que a segunda tentativa não mostra a exception de `CaptureController`

## 3. Palco e tela cheia

- [x] 3.1 Ocultar o badge de qualidade/FPS no `ScreenStage` quando não houver stream; verificar no teste que o palco ocioso não contém “FPS” nem “1080p”
- [x] 3.2 Fazer `requestStageFullscreen` (dock) e o botão do palco informarem falha em português se `requestFullscreen` rejeitar ou `fullscreenEnabled` for falso; verificar no teste com mock que o banner recebe essa mensagem
- [ ] 3.3 Na sala de dev, com share inativo: palco sem badge; com permissão de fullscreen do browser: dock “Tela cheia” entra em fullscreen

## 4. Labels de microfone

- [x] 4.1 Sanitizar `device.label` ao listar entradas (remover sufixo `(xxxx:xxxx)`); verificar testes da função com “HyperX Cloud III Wireless (03f0:05b7)” e com label sem VID:PID
- [ ] 4.2 No dock da sala, conferir que o seletor não mostra o par USB e que trocar de dispositivo ainda funciona (`deviceId` inalterado)

## Workflow follow-up

- Pedir apply desta change para implementar o código.
- Arquivar depois da revisão e do deploy da web.
