# Spec Delta

## ADDED Requirements

### Requirement: Token mascarado na tela de entrada
O campo de token de acesso SHALL ocultar o valor digitado por padrão. O usuário SHALL poder revelar ou ocultar o valor com um controle explícito. O token revelado SHALL permanecer no mesmo campo, sem copiar o valor para um texto visível permanente.

#### Scenario: Digitar o token
- **WHEN** o usuário foca o campo de token e digita caracteres
- **THEN** os caracteres aparecem mascarados (não em texto claro)

#### Scenario: Mostrar e ocultar o token
- **WHEN** o usuário aciona o controle de mostrar token e em seguida o de ocultar
- **THEN** o valor fica visível enquanto “mostrar” está ativo e volta a ser mascarado ao ocultar

### Requirement: Marca anunciada como Discórdia
O heading da marca na tela de entrada SHALL ter nome acessível exatamente “Discórdia”, mesmo que o “ó” tenha estilo visual próprio.

#### Scenario: Leitor de tela lê a marca
- **WHEN** um leitor de tela anuncia o heading principal da tela de entrada
- **THEN** o nome acessível é “Discórdia”, sem pausas ou letras isoladas no meio da palavra
