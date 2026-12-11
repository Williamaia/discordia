# Tasks

## 1. Identidade e tokens visuais

- [x] 1.1 Criar SVGs `logo-horizontal` e `logo-mark` (VYBE + monitor + coroa, paleta da spec) em `frontend/src/assets/branding/` e PNG 256/512 para favicon e `desktop/icon.png`; verificar que os arquivos abrem e não usam arte da série
- [x] 1.2 Copiar a referência visual para `docs/branding/vybe-reference.png` e escrever `brand-guidelines.md`, `color-palette.md` e `typography.md`; verificar que a paleta documentada bate com `#080610`–`#F52D58`
- [x] 1.3 Adicionar fontes (Bangers ou equivalente urbano + Inter/equivalente de UI) e variáveis CSS da paleta; verificar no teste ou snapshot que os custom properties existem em `styles`

## 2. Mídia só de vídeo e 1080p

- [x] 2.1 Remover captura/publicação de microfone em `webrtc` e LiveKit (sem `getUserMedia` de áudio, sem publish Microphone, ignorar speakers); verificar teste de init sem pedir mic
- [x] 2.2 Forçar `audio: false` em `getDisplayMedia` e no handler Electron (sem `applicationLoopback`); verificar teste de constraints e que o callback desktop entrega só `video`
- [x] 2.3 Apagar UI e módulos de áudio (`VoiceDock` áudio, `RemoteAudio`, `audioConstraints`, `roomSounds`, soundboard, `MIC_STATE` no cliente); verificar que `npm test` no frontend não importa esses módulos e a suíte antiga de mic/sons é substituída ou removida
- [x] 2.4 Fixar um único preset 1080p (sem 720p na UI) e manter `scaleResolutionDownBy` proporcional; verificar testes de `screenQuality` só com 1080p e ausência de seletor no render

## 3. Entrada e workspace

- [x] 3.1 Redesenhar `JoinForm` com logo VYBE, `aria-label="VYBE"`, copy de tela (não voz) e token mascarado; verificar testes de heading acessível e input `password`
- [x] 3.2 Montar o workspace (Sidebar, palco/StreamPreview, Participants, StreamControls, ConnectionStatus, vistas Configurações e Sobre) com vista local sem router; verificar testes de menu, palco ocioso sem AO VIVO/FPS e barra sem controles de áudio
- [x] 3.3 Palco ao vivo: vídeo 16:9 com letterbox, AO VIVO, 1080p, tela cheia com erro em PT, coroa no transmissor; verificar testes de palco com stream e de fullscreen recusado
- [x] 3.4 Efeitos (glow, hover, partículas leves, graffiti CSS) com `prefers-reduced-motion`; verificar que reduced-motion desliga partículas/gradiente animado (teste ou inspeção CSS)

## 4. Shell Electron visível

- [x] 4.1 Atualizar `productName`, título da janela, ícone, `backgroundColor` e filtro de captura para ignorar “VYBE”; verificar `desktop/package.json` e `main.js` (appId e `DISCORDIA_URL` inalterados)
- [x] 4.2 Atualizar `index.html`/título da web e copy visível restante; verificar busca no frontend sem “Discórdia” em UI (exceto docs/histórico se houver)

## 5. Integração

- [x] 5.1 Rodar `cd frontend && npm test` e `cd backend && mvn test`; verificar suíte verde
- [ ] 5.2 No app de dev: join, lista de participantes, iniciar/parar share, ausência de tracks de áudio no stream, 1080p na UI, fullscreen e resize da janela; verificar os fluxos da spec `stream-workspace` e `screen-share`

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Deploy da web no EasyPanel antes do `.exe` novo.
- Arquivar a change após revisão; a change `fix-qa-audit-bugs` fica obsoleta no que é voz/marca e pode ser arquivada ou abandonada à parte.
