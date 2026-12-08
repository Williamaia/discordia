# Spec Delta

## ADDED Requirements

### Requirement: Rótulo de microfone sem identificador USB
O seletor de entrada de áudio SHALL mostrar um nome amigável do dispositivo. NÃO SHALL incluir o sufixo de identificador USB no formato `(xxxx:xxxx)` (quatro dígitos hexadecimais, dois pontos, quatro dígitos hexadecimais). O identificador técnico do dispositivo usado para capturar áudio SHALL permanecer o mesmo.

#### Scenario: Headset USB com VID e PID no nome do sistema
- **WHEN** o sistema operacional enumera um microfone cujo rótulo contém um par VID:PID USB
- **THEN** o seletor mostra o nome sem esse par, por exemplo “HyperX Cloud III Wireless” em vez de “… (03f0:05b7)”

#### Scenario: Nome sem identificador USB
- **WHEN** o rótulo do dispositivo não contém um par VID:PID
- **THEN** o seletor mostra o nome original, sem cortes
