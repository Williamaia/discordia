# Design

## Context

Ver `proposal.md` (motivação) e as deltas em `specs/`.

Hoje: React+Vite carrega voz + tela. `WebRtcManager` pede microfone no `init`, publica áudio e tela no LiveKit ou na malha. `VoiceDock` concentra mute, volume, soundboard e seletor 720p/1080p. O Electron (`desktop/main.js`) injeta loopback `applicationLoopback:<pid>` na display media e carrega `https://discordia-discordia.stkhc9.easypanel.host` (ou `DISCORDIA_URL`). Captura: `getDisplayMedia` com preferência de janela, watchdog de freeze, um transmissor arbitrado no Spring Boot.

A change `fix-qa-audit-bugs` já deixou token mascarado, CaptureController novo por tentativa, erros de share em PT e fullscreen observável — reutilizar, não desfazer.

## Goals / Non-Goals

**Goals:**
- Trocar o chrome da sala (join + workspace) sem reescrever sinalização, ICE, LiveKit ou seletor Electron.
- Cortar áudio em todas as pontas que o usuário vê ou que entram no PeerConnection.
- Fixar o *alvo* de encode em 1080p; adaptação interna de bitrate/FPS da malha continua invisível.
- Identidade VYBE (SVG + ícone) alinhada à referência, com `prefers-reduced-motion`.

**Non-Goals:**
- Novo SFU, novo protocolo, mudar `appId` / URL EasyPanel / pacote `com.minivoice`.
- Papel persistente de “dono da sala” no backend (não existe hoje).
- Prometer 60 FPS ou 4K.

## Decisions

### 1. Reestruturar UI no mesmo `App`, sem router
Sidebar troca uma vista local (`stream` | `participants` | `settings` | `about`). O palco permanece montado na vista Stream para o vídeo não desmontar. Alternativa: React Router — desnecessário numa SPA de uma sala.

### 2. Cortar áudio no cliente e no shell; backend inerte
Remover `getUserMedia` de mic, `audioConstraints`, `RemoteAudio`, `roomSounds`, soundboard, `MIC_STATE` no cliente, e o callback de display media com `audio` no Electron. LiveKit: não publicar Microphone; ignorar `ActiveSpeakersChanged`. Campos `micEnabled` / `PLAY_SOUND` no JSON podem continuar para não quebrar clientes velhos; o VYBE não os envia nem os mostra. Alternativa: reescrever o signaling Java agora — custo sem ganho de produto.

### 3. 1080p de produto, adaptação só no encoder
Um preset `{1920,1080,30, 3.5 Mbps}`. Sem seletor. `screenShareSendParams` pode ainda baixar bitrate/FPS conforme espectadores na malha (comportamento atual), mas a UI sempre diz 1080p. Captura nativa sem forçar width/height (`resizeMode: none`); `scaleResolutionDownBy` limita o envio. Alternativa: forçar 1920×1080 na captura — já foi rejeitado porque o Chromium recorta e parece zoom.

### 4. “Proprietário” = transmissor ativo
Coroa no participante com `sharingScreen`. Sem transmissor, ninguém é dono. Alternativa: primeiro da lista — mentiria o modelo atual (sala única por token).

### 5. Logo em SVG + PNG, fontes web
Lettering próprio (não o logo da série): palavra VYBE em estilo Bangers/Permanent Marker, monitor e coroa, contorno `#8500FF`, acentos `#B8FF00`. Versões `logo-horizontal.svg` e `logo-mark.svg`; PNG 256/512 para `desktop/icon.png` e favicon. UI: Inter (ou equivalente) para textos. Alternativa: imagem raster só — pior em DPI misto.

### 6. Identificadores técnicos intactos
Mudar `productName`, `title`, ícone, copy e filtro de janela do capturer (passar a ignorar “VYBE” além de “discordia”). Manter `appId: app.discordia.desktop`, env `DISCORDIA_URL`, URL de produção. Alternativa: `app.vybe.desktop` — risco de instalador paralelo e perda de associação Windows.

### 7. Efeitos com teto de desempenho
Glow e hover em CSS; partículas em canvas leve (poucos sprites, pausar fora de vista); graffiti em CSS/SVG de baixa opacidade. Respeitar `prefers-reduced-motion` (sem partículas, sem gradiente animado). Alternativa: WebGL — excesso para um shell de stream.

### 8. Configurações mínimas
Lembrar nome/token, sair da sala, texto sobre captura 1080p (informativo, não editável). Sem devices.

## Risks / Trade-offs

- [Malha com muitos viewers ainda baixa FPS interno] → UI não promete 60 FPS; spec admite a capacidade atual.
- [Cliente antigo ainda manda áudio] → VYBE não reproduz; SFU pode receber tracks órfãs até todos atualizarem.
- [`.exe` antigo com título Discórdia] → a web nova já é VYBE; ícone/título só no próximo build desktop.
- [Tela cheia exclusiva sem quadro] → manter watchdog + fallback de tela do Electron, só vídeo.
- [QA em voo] → absorver token/erros/fullscreen; descartar labels de mic e aria-label Discórdia.

## Migration Plan

1. Deploy da web (EasyPanel): join e sala VYBE, sem áudio. `.exe` atual continua carregando a URL.
2. Build desktop com ícone/título VYBE (mesmo `appId`).
3. Rollback: revert do frontend no host; shell antigo volta a mostrar a web anterior.

## Open Questions

Nenhuma que altere specs. FPS alvo permanece o da infra (hoje 30 no preset LiveKit / malha).
