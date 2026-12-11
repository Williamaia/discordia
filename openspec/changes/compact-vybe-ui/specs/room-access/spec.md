# Spec Delta

## ADDED Requirements

### Requirement: Entrada compacta
A tela de entrada SHALL mostrar só a marca VYBE em escala reduzida, campos de nome e token, opção de lembrar e o botão Entrar. NÃO SHALL exibir partículas, fundo graffiti animado, segundo heading nem subtítulo promocional.

#### Scenario: Abrir a entrada
- **WHEN** o usuário vê o formulário de join
- **THEN** há marca, nome, token e Entrar, e não há partículas, heading “Entrar na sala” nem frase promocional abaixo da marca

## MODIFIED Requirements

### Requirement: Copy da entrada VYBE
A tela de entrada SHALL identificar o produto pelo logo VYBE e pedir nome e token. NÃO SHALL usar um heading extra, subtítulo promocional nem descrever o produto como sala de voz.

#### Scenario: Textos da entrada
- **WHEN** o usuário vê o formulário de join
- **THEN** a marca visível é VYBE, os campos são nome e token, e não há heading “Entrar na sala” nem menção a voz
