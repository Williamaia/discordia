# Mini Voice

Sala de voz minimalista (estilo Discord enxuto) para **no máximo 10 usuários** simultâneos.

- Entrada só com **nome + token** (sem cadastro)
- Áudio e compartilhamento de tela via **WebRTC P2P** (mesh)
- Backend Spring Boot apenas para **sinalização WebSocket** + validação de token
- STUN por padrão; TURN (coturn) opcional via variáveis de ambiente

## Arquitetura (decisões)

| Decisão | Motivo |
|--------|--------|
| Mesh P2P (sem SFU) | Limite de 10 usuários — viável sem servidor de mídia |
| WebSocket JSON cru | Sinalização simples (`JOIN`, `OFFER`, `ANSWER`, `ICE_CANDIDATE`…) |
| Tokens em memória (`ROOM_TOKENS`) | MVP sem banco; tokens nunca listados no frontend |
| `/api/ice-config` | Entrega STUN/TURN ao cliente sem embutir segredos de sala |
| 1 compartilhamento de tela | Arbitragem no backend evita corridas |
| Heartbeat `PING`/`PONG` | Detecta abas mortas e libera vaga |

Fluxo de mídia: **navegador ↔ navegador**. O Spring Boot **não** recebe áudio/vídeo.

```
Browser ──WSS──► Nginx ──► Spring Boot (sinalização)
Browser ──WebRTC P2P──► Browser (áudio / tela)
Browser ──STUN/TURN──► (NAT traversal; TURN opcional)
```

## Estrutura

```
├── backend/          Spring Boot 21 + WebSocket
├── frontend/         React + TypeScript + Vite
├── nginx/            Proxy local e template HTTPS
├── coturn/           Config de TURN opcional
├── docker-compose.yml
├── .env.example
└── README.md
```

## Executar localmente com Docker

```bash
cp .env.example .env
docker compose -f docker-compose.local.yml up -d --build
```

Abra **http://localhost**

Token padrão de desenvolvimento: veja `ROOM_TOKENS` no `.env`

### Desenvolvimento sem Docker

**Backend**

```bash
cd backend
# Java 21 + Maven
mvn spring-boot:run
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Vite em http://localhost:5173 (proxy `/api` e `/ws` → `:8080`).

### Testes

```bash
cd backend && mvn test
cd frontend && npm test
```

## EasyPanel (mesmo VPS do n8n)

Na tela **+ Serviço**, escolha **Compose** (não Aplicativo).

1. Fonte: repositório GitHub `Williamaia/discordia` (autorize acesso ao repo privado)
2. Arquivo: `docker-compose.easypanel.yml`
3. Variáveis de ambiente do compose:
   ```env
   ROOM_TOKENS=furadashoppe+fe416d26-f89a-4faa-ad7b-4faec1365fe2
   ROOM_MAX_USERS=10
   CORS_ALLOWED_ORIGINS=https://SEU_DOMINIO
   STUN_URLS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
   ```
4. Domínio público no serviço **`discordia`** (porta **80**) — o EasyPanel já cria `*.easypanel.host`
5. Deploy / Rebuild

O serviço `discordia` (nginx) encaminha `/` → frontend e `/api` + `/ws` → backend.

## Produção na Hostinger (VPS + Docker)

> Precisa de **VPS com Docker** (template Ubuntu + Docker). Hospedagem compartilhada não serve.

### 1. VPS e domínio

1. Crie um VPS Hostinger com template **Docker**
2. Aponte um registro **A** do domínio para o IP do VPS (ex.: `discordia.seudominio.com`)
3. No firewall do VPS, libere **80** e **443** TCP

### 2. Clonar e configurar

```bash
ssh root@SEU_IP_VPS

git clone https://github.com/Williamaia/discordia.git
cd discordia
cp .env.example .env
nano .env
```

Repo privado: use um [Personal Access Token](https://github.com/settings/tokens) no `git clone`, ou chave SSH.

Exemplo de `.env`:

```env
DOMAIN=discordia.seudominio.com
ROOM_TOKENS=token-amigo1,token-amigo2
ROOM_MAX_USERS=10
CORS_ALLOWED_ORIGINS=https://discordia.seudominio.com
STUN_URLS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
```

### 3. Subir com HTTPS (script)

```bash
sudo apt update && sudo apt install -y certbot
chmod +x scripts/*.sh
./scripts/hostinger-up.sh
```

O script:

1. Gera `nginx/nginx.prod.conf` a partir do `DOMAIN`
2. Emite certificado Let's Encrypt (se ainda não existir)
3. Sobe `docker-compose.prod.yml` (HTTP→HTTPS, WSS, API)

Abra `https://seu.dominio` e entre com um token do `.env`.

### 4. Comandos úteis

```bash
# logs
docker compose -f docker-compose.prod.yml logs -f

# rebuild após git pull
git pull
./scripts/prepare-prod.sh
docker compose -f docker-compose.prod.yml --env-file .env up -d --build

# renovar certificado (cron mensal)
sudo certbot renew
docker compose -f docker-compose.prod.yml exec nginx nginx -s reload
```

### 5. TURN (opcional)

Se áudio/tela falhar em 4G/CGNAT, configure `TURN_*` no `.env` e:

```bash
docker compose -f docker-compose.prod.yml --env-file .env --profile turn up -d
docker compose -f docker-compose.prod.yml --env-file .env up -d --force-recreate backend
```

## Produção em VPS Linux (domínio + HTTPS)

### 1. Pré-requisitos

- VPS com Docker + Docker Compose
- Domínio apontando (A/AAAA) para o IP da VPS
- Portas abertas (ver seção Firewall abaixo)

### 2. Configurar ambiente

```bash
git clone https://github.com/Williamaia/discordia.git && cd discordia
cp .env.example .env
```

Edite `.env`:

```env
DOMAIN=voice.seudominio.com
ROOM_TOKENS=token-secreto-1,token-secreto-2
CORS_ALLOWED_ORIGINS=https://voice.seudominio.com
STUN_URLS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
```

### 3. Certificado e stack de produção

```bash
chmod +x scripts/*.sh
sudo apt install -y certbot   # se necessário
./scripts/hostinger-up.sh
```

Ou manualmente:

```bash
./scripts/prepare-prod.sh
sudo certbot certonly --standalone -d "$DOMAIN"
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

### 4. Ativar TURN (coturn) — opcional, recomendado atrás de NAT restrito

1. Defina no `.env`:

```env
TURN_EXTERNAL_IP=<IP_PUBLICO_DA_VPS>
TURN_USERNAME=turnuser
TURN_CREDENTIAL=senha-forte
TURN_REALM=voice.seudominio.com
TURN_URLS=turn:voice.seudominio.com:3478?transport=udp,turn:voice.seudominio.com:3478?transport=tcp
```

2. Suba o perfil TURN:

```bash
docker compose -f docker-compose.prod.yml --env-file .env --profile turn up -d
```

3. Recrie o backend para publicar a nova `TURN_URLS` em `/api/ice-config`.

A arquitetura não muda: o frontend já consome ICE via API.

## Firewall — portas

| Porta | Protocolo | Serviço | Obrigatório? |
|------|-----------|---------|--------------|
| 80 | TCP | HTTP / ACME | Sim (redirect + renovação) |
| 443 | TCP | HTTPS + WSS | Sim |
| 3478 | UDP/TCP | TURN (coturn) | Se usar TURN |
| 5349 | TCP | TURNS (TLS) | Opcional |
| 49160–49200 | UDP | Relay de mídia coturn | Se usar TURN |

**Não** é necessário expor a porta `8080` do Spring Boot publicamente — só via Nginx.

WebRTC P2P usa portas efêmeras nos clientes; o servidor só precisa de TURN aberto se o STUN não bastar (NATs simétricos, etc.).

## API / sinalização

### REST

- `GET /api/health`
- `GET /api/ice-config` — servidores STUN/TURN
- `GET /api/room/status` — contagem (sem tokens)

### WebSocket `/ws`

Cliente → servidor: `JOIN`, `LEAVE`, `OFFER`, `ANSWER`, `ICE_CANDIDATE`, `MIC_STATE`, `SCREEN_SHARE_START`, `SCREEN_SHARE_STOP`, `PING`

Servidor → cliente: `JOINED`, `USER_JOINED`, `USER_LEFT`, `OFFER`, `ANSWER`, `ICE_CANDIDATE`, `MIC_STATE`, `SCREEN_SHARE_STARTED`, `SCREEN_SHARE_STOPPED`, `PONG`, `ERROR`

IDs de usuário são UUID temporários — **nunca** o token.

## Segurança

- Tokens validados só no backend
- Lista de tokens **nunca** enviada ao frontend
- CORS restrito a `CORS_ALLOWED_ORIGINS`
- Logs mascaram tokens (`ab****yz`)
- Em produção use HTTPS/WSS

## Limitações do MVP

- Uma única sala
- Sem chat, contas, gravação ou SFU
- Mesh P2P: custo de conexão cresce com N² (aceitável até ~10)
