# Spec Delta

## ADDED Requirements

### Requirement: Chrome da sala segue o tema
Vidro, bordas, lista de pessoas e acentos da sala SHALL usar os tokens do tema ativo. NÃO SHALL restar preenchimento roxo fixo quando o tema não for Roxo e verde.

#### Scenario: Azul e gelo na sala
- **WHEN** o usuário escolhe Azul e gelo e entra na sala
- **THEN** a lista de pessoas e o vidro da sala usam o par azul/gelo, não o roxo da paleta padrão
