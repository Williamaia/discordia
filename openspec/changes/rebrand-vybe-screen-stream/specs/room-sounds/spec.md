# Spec Delta

## REMOVED Requirements

### Requirement: Som ao entrar
**Reason**: O VYBE não reproduz áudio.
**Migration**: Remover o som de entrada no JOINED e em USER_JOINED.

### Requirement: Som ao sair
**Reason**: O VYBE não reproduz áudio.
**Migration**: Remover o som de saída no hangup e em USER_LEFT.

### Requirement: Sons de compartilhamento
**Reason**: O VYBE não reproduz áudio.
**Migration**: Remover cues de SCREEN_SHARE_STARTED e SCREEN_SHARE_STOPPED.

### Requirement: Soundboard para a sala inteira
**Reason**: O soundboard é áudio e o produto deixa de ter voz.
**Migration**: Remover o botão de cifra, PLAY_SOUND/SOUND_PLAYED no cliente e a reprodução do clipe. O backend pode ignorar PLAY_SOUND sem quebrar o join.
