# Spec Delta

## ADDED Requirements

### Requirement: Overlay só no hover
Os controles da sala SHALL aparecer sobre o palco quando o ponteiro ou o foco de teclado estiver no palco. Sem hover nem foco, o overlay NÃO SHALL ocupar a vista. Em toque, o primeiro toque no palco SHALL revelar o overlay.

#### Scenario: Palco em repouso
- **WHEN** o usuário está na sala e o ponteiro não está no palco
- **THEN** o palco aparece sem a barra de controles

#### Scenario: Hover no palco
- **WHEN** o ponteiro entra no palco
- **THEN** o overlay de controles fica visível sobre a base do palco

## MODIFIED Requirements

### Requirement: Barra inferior sem áudio
Os controles SHALL viver num overlay agrupado sobre a base do palco, no padrão de grupos de ícones iguais (foto 2), só com ações da app: nome da sala, 1080p, tela cheia, iniciar/parar e sair. NÃO SHALL misturar estilos (gradiente vs pílula vs ícone vs hang-up solto), nem oferecer áudio, câmera, atividades ou menu “mais”.

#### Scenario: Controles da sala
- **WHEN** o overlay está visível
- **THEN** nome, 1080p, tela cheia, iniciar/parar e sair estão no overlay, com o mesmo estilo de ícone agrupado, hang-up vermelho à parte, sem controles de áudio

### Requirement: Sair visível na barra
Sair da sala SHALL estar no overlay de controles, no grupo vermelho à direita, acionável num clique quando o overlay estiver visível. NÃO SHALL exigir o menu da conta.

#### Scenario: Sair da sala
- **WHEN** o overlay está visível e o usuário aciona Sair
- **THEN** sai da sala e volta à tela de entrada
