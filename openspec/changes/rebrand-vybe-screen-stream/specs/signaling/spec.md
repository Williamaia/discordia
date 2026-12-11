# Spec Delta

## ADDED Requirements

### Requirement: Cliente sem sinalização de áudio
O cliente SHALL NÃO enviar nem tratar `MIC_STATE`, `PLAY_SOUND` ou `SOUND_PLAYED` para operar a sala. Join, presença, oferta WebRTC e arbitragem de tela permanecem.

#### Scenario: Ciclo de sala sem áudio
- **WHEN** um participante entra, inicia tela e sai
- **THEN** o fluxo usa JOIN/JOINED, SCREEN_SHARE_* e LEAVE, e não depende de estado de microfone nem de soundboard
