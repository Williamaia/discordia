# Tasks

## 1. Entrada compacta

- [x] 1.1 Remover partículas, graffiti, heading e subtítulo do `JoinForm`; deixar marca + nome + token + lembrar + Entrar, e verificar que os testes de join ainda passam e o DOM não contém `particle-field` nem “Entrar na sala”
- [x] 1.2 Reduzir o lettering VYBE na entrada (~1.8rem) e o glow do cartão em CSS, e verificar no teste de tokens/marca que a palavra VYBE segue no heading e o tamanho computado é menor que o clamp antigo

## 2. Trilho e menu

- [x] 2.1 Trocar a sidebar para trilho ~64px com `Logo` mark, nav só Stream e Participantes, ponto de conexão e `aria-label`s, e verificar que o teste da sala não encontra `nav-settings` nem `nav-about`
- [x] 2.2 Criar `AccountMenu` com Sair, Esquecer credenciais (se houver) e linha VYBE — Screen Stream; remover vistas `SettingsView`/`AboutView` do palco, e verificar teste do menu: palco permanece, `leave-button` existe no popover

## 3. Palco e barra

- [x] 3.1 Esvaziar o palco ocioso (sem logo, partículas, slogan ou CTA) e no ao vivo deixar só overlay AO VIVO + nome, sem 1080p duplicado nem botão de tela cheia no palco; verificar `StreamPreview` tests
- [x] 3.2 Compactar `StreamControls`: nome da sala, 1080p uma vez, tela cheia, iniciar/parar; tirar “Pronto para transmitir”; verificar teste da barra sem esse texto e com um único `quality-fixed`/`quality-pill`
- [x] 3.3 Apagar `ParticleField` se não restar uso, suavizar glow/padding do workspace, e verificar `npm test` no frontend (32+ testes, sem regressão de captura)

## Workflow follow-up

- Aplicar só depois do pedido explícito do usuário.
- Arquivar `rebrand-vybe-screen-stream` antes desta change, para os MODIFIED de `branding` e `stream-workspace` terem spec-alvo.
- Implantar no EasyPanel pelo `main`, no serviço que já existe.
