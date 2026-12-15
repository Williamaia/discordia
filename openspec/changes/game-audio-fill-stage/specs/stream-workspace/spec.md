# Spec Delta

## Purpose

Define o espaço de trabalho da sala VYBE: palco 16:9 ao lado da lista, overlay no hover, sem controles de voz.

## ADDED Requirements

### Requirement: Palco no maior 16:9 da coluna
O palco SHALL ocupar o maior retângulo 16:9 que caiba na coluna ao lado da lista, sem teto de largura 1280px. O vídeo SHALL caber proporcionalmente (`contain`), sem distorção e sem faixa preta grande causada por um palco menor que a área disponível.

#### Scenario: Janela larga
- **WHEN** a coluna do palco é mais larga que 1280px
- **THEN** o palco cresce além de 1280px até o limite 16:9 da coluna

#### Scenario: Proporção da fonte
- **WHEN** o conteúdo capturado não é 16:9
- **THEN** o vídeo aparece inteiro no palco, com barras só no viewport se a proporção exigir
