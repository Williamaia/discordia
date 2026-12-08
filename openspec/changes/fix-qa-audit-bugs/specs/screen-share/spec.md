# Spec Delta

## ADDED Requirements

### Requirement: Erro de compartilhamento em linguagem do produto
Se o compartilhamento de tela ou jogo falhar por motivo diferente de o usuário cancelar o seletor, o sistema SHALL mostrar uma mensagem em português no banner de erro. O banner NÃO SHALL exibir o texto nativo de exceção do navegador (por exemplo mensagens em inglês sobre `getDisplayMedia`).

#### Scenario: Falha ao abrir o seletor
- **WHEN** o usuário pede para compartilhar e o navegador recusa a captura por erro técnico
- **THEN** o banner descreve a falha em português e oferece fechar o alerta

#### Scenario: Usuário cancela o seletor
- **WHEN** o usuário abre o seletor e cancela
- **THEN** o sistema usa a mensagem já existente de compartilhamento cancelado, não uma exception crua

### Requirement: Nova tentativa de captura após falha
Uma falha ou cancelamento de compartilhamento NÃO SHALL impedir a tentativa seguinte. Cada pedido de compartilhar SHALL poder abrir o seletor de novo (ou falhar com mensagem própria), em vez de falhar só porque uma captura anterior já tinha começado.

#### Scenario: Clicar de novo após erro
- **WHEN** o primeiro pedido de compartilhar falha e o usuário clica outra vez em compartilhar
- **THEN** o sistema tenta abrir o seletor novamente, sem reutilizar o estado interno da tentativa anterior

### Requirement: Palco ocioso sem métricas de qualidade
Enquanto ninguém compartilha, o palco NÃO SHALL mostrar resolução, preset de qualidade nem FPS. Com compartilhamento ativo, o palco SHALL mostrar a resolução recebida ou o limite de qualidade escolhido, junto com o FPS.

#### Scenario: Sala sem transmissão
- **WHEN** o usuário está na sala e ninguém está compartilhando tela
- **THEN** o palco indica que não há transmissão e não exibe badge de qualidade nem FPS

#### Scenario: Transmissão ativa
- **WHEN** há um compartilhamento ativo no palco
- **THEN** o palco pode mostrar resolução ou qualidade e FPS da transmissão

### Requirement: Tela cheia com resultado observável
O controle de tela cheia da sala SHALL colocar o palco em tela cheia quando o ambiente permitir. Se o ambiente recusar, o sistema SHALL informar a falha em português. NÃO SHALL ignorar o clique em silêncio.

#### Scenario: Ambiente permite tela cheia
- **WHEN** o usuário aciona tela cheia e a API de fullscreen do documento está disponível
- **THEN** o palco entra em tela cheia

#### Scenario: Ambiente recusa tela cheia
- **WHEN** o usuário aciona tela cheia e o ambiente bloqueia a operação
- **THEN** o usuário vê uma mensagem em português de que não foi possível entrar em tela cheia
