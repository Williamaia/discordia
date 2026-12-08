# Proposal

## Why

A auditoria QA de 8 de dezembro de 2026 encontrou falhas visíveis no join e na sala: token em texto claro, marca ilegível para leitor de tela, share que explode com exception crua de `CaptureController`, palco ocioso com badge de qualidade, tela cheia sem feedback, e VID:PID USB no seletor de microfone. Corrigir agora evita que o mesmo comportamento vá para o `.exe` (que só carrega a web de produção).

## What Changes

- Campo de token mascarado por padrão, com controle para mostrar/ocultar (QA-001).
- Nome acessível da marca “Discórdia” no heading do join (QA-002).
- Nova instância de `CaptureController` a cada `getDisplayMedia`; erros de captura em português, sem `Error.message` nativo (QA-004).
- Badge de resolução/FPS só com compartilhamento ativo (QA-005).
- “Tela cheia” entra em fullscreen ou explica a falha; sem no-op silencioso (QA-006).
- Labels de microfone sem sufixo USB `(vid:pid)` (QA-007).

Fora de escopo: QA-003 (`readonly` só na árvore AX; DOM já operável); hang-up; ensurdecer; share concluído no picker; picker WGC do Electron; tema claro; indicador visual do soundboard; mudar o padrão de “lembrar token”.

## Capabilities

### New Capabilities

- (nenhuma)

### Modified Capabilities

- `room-access`: token tratado como segredo na UI; marca anunciada como “Discórdia”.
- `screen-share`: captura não reutiliza `CaptureController`; erros de share humanizados; palco ocioso sem métricas de qualidade; fullscreen com resultado observável.
- `voice`: nomes de dispositivo de entrada sem identificador USB.

## Impact

Frontend: `JoinForm`, `ScreenStage`, `VoiceDock`, `App` (banner de erro e fullscreen), `webrtc`/`screenCapture` (ciclo de `CaptureController`), `audioConstraints` (labels). Testes Vitest do join, palco e labels. Sem mudança de API, signaling, LiveKit ou `.exe`.
