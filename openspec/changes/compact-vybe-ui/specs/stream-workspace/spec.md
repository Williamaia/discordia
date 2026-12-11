# Spec Delta

## ADDED Requirements

### Requirement: Menu curto da conta
A sala SHALL oferecer um menu compacto, fora do nav principal, com Sair da sala, opção de esquecer credenciais quando houver, e identificação breve do produto. Esse menu NÃO SHALL substituir o palco nem a lista de participantes.

#### Scenario: Abrir o menu
- **WHEN** o usuário abre o menu da conta
- **THEN** vê Sair da sala e a identificação VYBE, sem perder o palco para uma página inteira

## MODIFIED Requirements

### Requirement: Sidebar de navegação
A sala SHALL exibir uma sidebar estreita com o mark compacto VYBE e os itens Stream e Participantes. O item ativo SHALL ter destaque discreto, sem glow intenso. NÃO SHALL listar Configurações nem Sobre como itens de nav.

#### Scenario: Entrar na sala
- **WHEN** o usuário entra na sala
- **THEN** a sidebar mostra mark, Stream e Participantes, e não mostra Configurações nem Sobre no nav

### Requirement: Palco ocioso
Enquanto ninguém transmite, o palco SHALL ocupar a maior parte da janela com fundo escuro estático, sem copy. NÃO SHALL mostrar logo, partículas, fundo graffiti, slogan, botão de iniciar duplicado, resolução, FPS nem badge AO VIVO. O iniciar SHALL existir só na barra inferior.

#### Scenario: Sala sem transmissão
- **WHEN** o usuário está na sala e ninguém compartilha tela
- **THEN** o palco está vazio e escuro, e o único controle de iniciar está na barra inferior

### Requirement: Palco ao vivo
Com transmissão ativa, o palco SHALL exibir o conteúdo em 16:9 (letterbox se necessário), um overlay mínimo com indicador ao vivo e o nome de quem transmite, e tela cheia. NÃO SHALL repetir 1080p no palco se a qualidade já aparece na barra. O vídeo SHALL preservar a proporção original.

#### Scenario: Transmissão ativa
- **WHEN** há um compartilhamento ativo
- **THEN** o palco mostra o vídeo, um indicador ao vivo e quem transmite, sem duplicar o selo 1080p no overlay

#### Scenario: Tela cheia
- **WHEN** o usuário aciona tela cheia e o ambiente permite
- **THEN** o palco entra em tela cheia

#### Scenario: Tela cheia recusada
- **WHEN** o usuário aciona tela cheia e o ambiente bloqueia
- **THEN** o sistema informa a falha em português

### Requirement: Barra inferior sem áudio
A barra inferior SHALL mostrar nome da sala, um único estado de transmissão ou qualidade 1080p, botão iniciar/parar e tela cheia. NÃO SHALL oferecer volume, mute, ensurdecer, seletor de microfone, seletor 720p nem frases longas de status além do necessário.

#### Scenario: Controles da sala
- **WHEN** o usuário está na sala
- **THEN** a barra contém iniciar/parar e 1080p uma vez, e não contém controles de áudio nem texto “Pronto para transmitir” junto com 1080p

### Requirement: Configurações só de app e tela
Opções da aplicação (esquecer credenciais, sair da sala) SHALL viver no menu curto da conta. NÃO SHALL existir uma vista Configurações que ocupe o palco, nem seção de áudio.

#### Scenario: Abrir Configurações
- **WHEN** o usuário procura opções da aplicação na sala
- **THEN** encontra-as no menu da conta, não numa página que substitui o palco

### Requirement: Sobre
A identificação VYBE — Screen Stream SHALL aparecer no menu da conta ou num diálogo curto. NÃO SHALL existir uma vista Sobre que ocupe o palco, nem a marca Discórdia.

#### Scenario: Abrir Sobre
- **WHEN** o usuário abre a identificação do produto
- **THEN** o texto apresenta VYBE — Screen Stream sem substituir o palco
