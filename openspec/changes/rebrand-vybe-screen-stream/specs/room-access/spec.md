# Spec Delta

## ADDED Requirements

### Requirement: Token mascarado na tela de entrada
O campo de token de acesso SHALL ocultar o valor digitado por padrão. O usuário SHALL poder revelar ou ocultar o valor com um controle explícito. O token revelado SHALL permanecer no mesmo campo.

#### Scenario: Digitar o token
- **WHEN** o usuário foca o campo de token e digita caracteres
- **THEN** os caracteres aparecem mascarados (não em texto claro)

#### Scenario: Mostrar e ocultar o token
- **WHEN** o usuário aciona o controle de mostrar token e em seguida o de ocultar
- **THEN** o valor fica visível enquanto “mostrar” está ativo e volta a ser mascarado ao ocultar

### Requirement: Copy da entrada VYBE
A tela de entrada SHALL pedir nome e token para o VYBE — Screen Stream. NÃO SHALL descrever o produto como sala de voz.

#### Scenario: Textos da entrada
- **WHEN** o usuário vê o formulário de join
- **THEN** o heading e o subtítulo falam de compartilhamento de tela, não de voz
