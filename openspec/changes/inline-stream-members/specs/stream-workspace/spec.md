# Spec Delta

## ADDED Requirements

### Requirement: Vista única da sala
A sala SHALL ter uma única vista: palco e lista de pessoas ao mesmo tempo. NÃO SHALL existir aba, item de nav ou página que substitua o palco pela lista de participantes.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra na sala
- **THEN** vê o palco e a lista de pessoas na mesma tela, sem controle para trocar para uma vista “Participantes”

### Requirement: Lista ao lado do palco
Em janela larga a lista SHALL aparecer numa coluna estreita ao lado do palco (não sobre o vídeo). Em janela estreita SHALL aparecer numa faixa compacta abaixo do palco, ainda na mesma tela. Em tela cheia do palco a lista NÃO SHALL aparecer.

#### Scenario: Janela larga
- **WHEN** o usuário está na sala com largura suficiente
- **THEN** a lista fica numa coluna ao lado do palco e o palco permanece 16:9 visível

#### Scenario: Janela estreita
- **WHEN** a janela é estreita
- **THEN** a lista fica abaixo do palco na mesma tela, sem aba para abri-la

#### Scenario: Tela cheia
- **WHEN** o palco está em tela cheia
- **THEN** só o palco é visível

### Requirement: Sair visível na barra
A sala SHALL exibir sair da sala no painel de controles, sempre visível, acionável num clique, com destaque de parada. NÃO SHALL exigir abrir o menu da conta para sair.

#### Scenario: Sair da sala
- **WHEN** o usuário aciona Sair no painel de controles
- **THEN** sai da sala e volta à tela de entrada

## MODIFIED Requirements

### Requirement: Shell de regiões da sala
A sala SHALL ocupar o viewport (`100vw` × `100vh`) com regiões fixas: trilho esquerdo, palco, lista de pessoas e painel de controles. NÃO SHALL posicionar controles com `space-between` de ponta a ponta nem usar vazio como único alinhamento.

#### Scenario: Abrir a sala
- **WHEN** o usuário entra na sala
- **THEN** trilho, palco, lista de pessoas e painel de controles são regiões distintas que preenchem a janela sem faixas vazias sem função

### Requirement: Sidebar de navegação
A sala SHALL exibir uma sidebar estreita e de largura constante com o mark VYBE e o grupo de conta (conexão + menu). NÃO SHALL listar Stream, Participantes, Configurações nem Sobre no nav, nem espalhar ícones isolados nos cantos da tela.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra na sala
- **THEN** a sidebar mostra mark e grupo de conta, sem Stream, Participantes, Configurações nem Sobre no nav

### Requirement: Tooltips no trilho
Cada ícone da sidebar SHALL expor nome acessível e tooltip no hover/foco (Menu, estado de conexão). NÃO SHALL haver tooltips de Stream ou Participantes, porque esses itens não existem.

#### Scenario: Hover no nav
- **WHEN** o ponteiro ou o foco está num ícone da sidebar
- **THEN** o nome da ação fica visível (tooltip ou equivalente)

### Requirement: Painel de participantes
A lista SHALL viver na tela de stream, com quantidade, avatar, nome, status online, marca “Você” no usuário local e identificação de quem transmite. NÃO SHALL mostrar atividade de voz, mute ou microfone, nem imitar chrome, grupos de cargo, popover de perfil ou estilo de status de outro produto.

#### Scenario: Lista na sala
- **WHEN** há um ou mais participantes na sala
- **THEN** cada um aparece na tela de stream com nome, avatar e status online, sem ícone de microfone, e o palco continua visível

### Requirement: Barra inferior sem áudio
Os controles SHALL viver num painel inferior único e agrupado, alinhado ao palco, com nome da sala, 1080p, tela cheia, iniciar/parar e sair da sala, todos alinhados verticalmente ao centro. NÃO SHALL espalhar nome e ações em extremidades opostas da janela, nem oferecer áudio ou seletor 720p.

#### Scenario: Controles da sala
- **WHEN** o usuário está na sala
- **THEN** nome, 1080p, tela cheia, iniciar/parar e sair estão no mesmo painel agrupado, sem controles de áudio

### Requirement: Menu curto da conta
A sala SHALL oferecer um menu compacto, fora do nav principal, com opção de esquecer credenciais quando houver, e identificação breve do produto. Sair da sala NÃO SHALL viver neste menu. Esse menu NÃO SHALL substituir o palco nem a lista de participantes.

#### Scenario: Abrir o menu
- **WHEN** o usuário abre o menu da conta
- **THEN** vê a identificação VYBE, sem botão Sair da sala no menu, e sem perder o palco
