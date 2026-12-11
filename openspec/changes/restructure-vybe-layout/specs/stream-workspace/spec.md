# Spec Delta

## ADDED Requirements

### Requirement: Shell de regiões da sala
A sala SHALL ocupar o viewport (`100vw` × `100vh`) com regiões fixas: trilho esquerdo, área de transmissão e painel de controles. NÃO SHALL posicionar controles com `space-between` de ponta a ponta nem usar vazio como único alinhamento.

#### Scenario: Abrir a sala
- **WHEN** o usuário entra na sala
- **THEN** trilho, palco e painel de controles são regiões distintas que preenchem a janela sem faixas vazias sem função

### Requirement: Palco 16:9 com moldura
O preview SHALL ser o elemento dominante, centrado, em proporção 16:9, com tamanho máximo limitado ao espaço da região. SHALL ter moldura com borda sutil e destaque neon. O vídeo ao vivo SHALL preservar a proporção original (letterbox se necessário).

#### Scenario: Medir o palco
- **WHEN** o usuário está na vista Stream
- **THEN** o palco está centrado em 16:9, não estica um retângulo preto até as bordas da janela, e mostra moldura neon discreta

### Requirement: Tooltips no trilho
Cada ícone da sidebar SHALL expor nome acessível e tooltip no hover/foco (Stream, Participantes, Menu, estado de conexão).

#### Scenario: Hover no nav
- **WHEN** o ponteiro ou o foco está num ícone da sidebar
- **THEN** o nome da ação fica visível (tooltip ou equivalente)

## MODIFIED Requirements

### Requirement: Sidebar de navegação
A sala SHALL exibir uma sidebar estreita e de largura constante com o mark VYBE e ícones agrupados: navegação (Stream, Participantes) e conta (conexão + menu). O item ativo SHALL ter destaque neon discreto. NÃO SHALL listar Configurações nem Sobre no nav, nem espalhar ícones isolados nos cantos da tela.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra na sala
- **THEN** a sidebar mostra mark, grupo Stream/Participantes e grupo de conta, sem Configurações nem Sobre no nav

### Requirement: Palco ocioso
Enquanto ninguém transmite, o palco 16:9 SHALL mostrar um estado vazio elaborado: ícone, título e instrução para iniciar pela barra inferior. NÃO SHALL ser só um retângulo preto, nem partículas, graffiti, lettering gigante, segundo botão de iniciar, 1080p, FPS ou badge AO VIVO. O iniciar SHALL existir só no painel de controles.

#### Scenario: Sala sem transmissão
- **WHEN** o usuário está na sala e ninguém compartilha tela
- **THEN** o palco mostra ícone, título e instrução, e o único controle de iniciar está no painel inferior agrupado

### Requirement: Palco ao vivo
Com transmissão ativa, o palco SHALL exibir o conteúdo em 16:9 na moldura, overlay mínimo (ao vivo + quem transmite) e tela cheia pelo painel. NÃO SHALL repetir 1080p no palco.

#### Scenario: Transmissão ativa
- **WHEN** há um compartilhamento ativo
- **THEN** o palco mostra o vídeo 16:9 na moldura, indicador ao vivo e quem transmite, sem selo 1080p no overlay

#### Scenario: Tela cheia
- **WHEN** o usuário aciona tela cheia e o ambiente permite
- **THEN** o palco entra em tela cheia

#### Scenario: Tela cheia recusada
- **WHEN** o usuário aciona tela cheia e o ambiente bloqueia
- **THEN** o sistema informa a falha em português

### Requirement: Barra inferior sem áudio
Os controles SHALL viver num painel inferior único e agrupado, alinhado ao palco, com nome da sala, 1080p, tela cheia e iniciar/parar, todos alinhados verticalmente ao centro. NÃO SHALL espalhar nome e ações em extremidades opostas da janela, nem oferecer áudio ou seletor 720p.

#### Scenario: Controles da sala
- **WHEN** o usuário está na sala
- **THEN** nome, 1080p, tela cheia e iniciar/parar estão no mesmo painel agrupado, sem controles de áudio
