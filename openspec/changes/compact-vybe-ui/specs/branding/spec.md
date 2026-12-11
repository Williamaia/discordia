# Spec Delta

## MODIFIED Requirements

### Requirement: Tipografia urbana e de leitura
O lettering da marca SHALL ter aparência urbana (inclinação e contorno leves), sem reproduzir o logotipo oficial de Um Maluco no Pedaço, e SHALL aparecer só na tela de entrada em tamanho contido. Na sala, o chrome SHALL usar o mark compacto e a fonte de leitura. Textos funcionais SHALL usar fonte de leitura confortável.

#### Scenario: Marca no palco ocioso
- **WHEN** ninguém está transmitindo
- **THEN** o palco não exibe o lettering VYBE urbano; a marca na sala fica no mark da sidebar

#### Scenario: Marca na entrada
- **WHEN** o usuário está na tela de entrada
- **THEN** o lettering VYBE aparece em escala reduzida, sem ocupar a maior parte do cartão

### Requirement: Logo próprio
O sistema SHALL exibir um logo VYBE próprio (palavra VYBE, símbolo de monitor/tela e coroa complementar) na tela de entrada (versão horizontal compacta), na sidebar da sala (versão mark) e como ícone do aplicativo desktop.

#### Scenario: Sidebar
- **WHEN** o usuário está na sala
- **THEN** a sidebar mostra só o mark compacto VYBE, não o lettering horizontal gigante nem o mark antigo da Discórdia
