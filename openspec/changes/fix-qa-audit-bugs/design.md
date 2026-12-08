# Design

## Context

Ver `proposal.md` (Why). O join hoje usa `type="text"` no token e o wordmark parte o “ó” num `<span>` sem nome acessível. `acquireDisplayMedia` cria um `CaptureController`, chama `getDisplayMedia` com constraints avançadas e, no `catch`, chama de novo **com o mesmo controller** — o Chromium recusa com a mensagem vista na QA. O palco pinta `quality.label` + FPS mesmo sem `stream`. `requestStageFullscreen` engole o `catch`. `listAudioInputs` devolve `device.label` cru do SO.

## Goals / Non-Goals

**Goals:**
- Uma tentativa de captura = um `CaptureController` novo; fallback não reutiliza o anterior.
- Banner de share e fullscreen só em português, mapeado a partir do tipo de falha.
- UI de join e palco alinhada aos deltas de `room-access`, `screen-share` e `voice`.

**Non-Goals:**
- Não alterar o picker WGC do Electron nem o IPC de captura.
- Não persistir “mostrar token” nem mudar o default de “lembrar”.
- Não forçar fullscreen em webviews que recusam a API (só informar).

## Decisions

### 1. Token: `type="password"` + botão no mesmo campo
`autocomplete="off"` permanece. Um botão “Mostrar token” / “Ocultar token” troca o `type` entre `password` e `text`. Alternativa rejeitada: só `password` sem revelar — cola de token fica cega e gera suporte.

### 2. Marca: `aria-label="Discórdia"` no `h1`
O span `.accent-o` fica para o visual. Alternativa (`aria-hidden` no ó + texto off-screen) é mais frágil; um label no heading cobre o nome acessível.

### 3. Controller: instância nova na primeira chamada e no fallback
Em `acquireDisplayMedia`, o fallback chama `createCaptureController()` de novo (ou omite o controller se a API não existir). Nunca passa o mesmo objeto a duas invocações de `getDisplayMedia`. Alternativa (abandonar `CaptureController`) perderia `setFocusBehavior('no-focus-change')` no caminho feliz.

### 4. Mensagens de share
`NotAllowedError` continua com o texto de cancelamento já existente. Qualquer outro `Error` (incl. `InvalidStateError` de controller) vira uma frase fixa em português, por exemplo “Não foi possível iniciar o compartilhamento. Tente de novo.” Não interpolar `e.message`.

### 5. Badge só com `stream`
Em `ScreenStage`, o badge some quando `!hasStream`. Com stream, mantém resolução real ou preset + FPS.

### 6. Fullscreen: propagar falha para o banner
O `catch` de `requestFullscreen` deixa de ser vazio: define o erro da sala. Se `fullscreenEnabled` for falso, avisar antes de tentar. Webview do Cursor pode continuar recusando — aí a mensagem é o comportamento correto.

### 7. Labels: sanitizar na listagem
Função pura que remove ` \([0-9a-fA-F]{4}:[0-9a-fA-F]{4}\)` no fim (e espaços extras). `deviceId` intacto. Alternativa (esconder no `<option>` só) deixaria o mesmo texto em outros usos da lista.

## Risks / Trade-offs

- [Webview recusa fullscreen] → Mitigação: mensagem em português; validar no Chrome e no `.exe`.
- [Constraints avançadas ainda falham no 1º `getDisplayMedia`] → Mitigação: fallback com **outro** controller; o erro de reuso some mesmo se o 1º throw continuar.
- [Gerenciador de senhas sugerir o campo] → Mitigação: `autocomplete="off"`; não usar `current-password`.
- [Label sem VID:PID fica genérico demais] → Aceitável; o SO ainda distingue pelo `deviceId`.

## Migration Plan

Só frontend. Deploy da web de produção atualiza o `.exe` no próximo open. Rollback = revert do deploy web.
