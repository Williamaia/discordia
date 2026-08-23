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
# edite ROOM_TOKENS se quiser

docker compose up -d --build
```

Abra **http://localhost**

Token padrão de desenvolvimento: `dev-token-abc123`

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

## Produção em VPS Linux (domínio + HTTPS)

### 1. Pré-requisitos

- VPS com Docker + Docker Compose
- Domínio apontando (A/AAAA) para o IP da VPS
- Portas abertas (ver seção Firewall abaixo)

### 2. Configurar ambiente

```bash
git clone <seu-repo> mini-voice && cd mini-voice
cp .env.example .env
```

Edite `.env`:

```env
DOMAIN=voice.seudominio.com
ROOM_TOKENS=token-secreto-1,token-secreto-2
CORS_ALLOWED_ORIGINS=https://voice.seudominio.com
STUN_URLS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
```

### 3. Certificado Let's Encrypt

Exemplo com Certbot (nginx do host ou container one-shot):

```bash
# No host, com porta 80 livre temporariamente:
sudo certbot certonly --standalone -d voice.seudominio.com
```

Monte os certificados no serviço nginx (ajuste `docker-compose` para produção):

```yaml
  nginx:
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.prod.conf:/etc/nginx/conf.d/default.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
```

Gere o conf de produção:

```bash
sed "s/__DOMAIN__/voice.seudominio.com/g" nginx/nginx.conf.template > nginx/nginx.prod.conf
```

Suba o stack:

```bash
docker compose up -d --build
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
docker compose --profile turn up -d
```

3. Reinicie o backend para publicar a nova `TURN_URLS` em `/api/ice-config`.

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
