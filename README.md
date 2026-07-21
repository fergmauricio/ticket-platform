# Ticket Platform

Plataforma de venda de ingressos online, construída como projeto de estudo de
arquitetura de microserviços: bancos por serviço, mensageria, Saga com
compensação, Event Sourcing, Redis para lock-free consumption e cache.

Este é um Projeto de portfólio e todas decisões de arquitetura estão documentadas em `docs/architecture/`.

## Arquitetura

| Serviço | Responsabilidade | Porta | Banco |
|---|---|---|---|
| `gateway` | Ponto único de entrada, roteamento, rate limiting | 3000 | — |
| `identity-service` | Autenticação e usuários | 3001 | PostgreSQL |
| `catalog-service` | Cadastro de eventos, locais, sessões, lotes | 3002 | PostgreSQL |
| `inventory-service` | Reserva de ingressos, pool de códigos/QR, Event Sourcing | 3003 | PostgreSQL + Redis |
| `order-service` | Orquestrador da Saga de compra | 3004 | PostgreSQL |
| `payment-service` | ACL com fallback entre até 3 gateways de pagamento | 3005 | PostgreSQL |
| `notification-service` | Consumidor assíncrono de e-mail (fila) | 3006 | — |
| `frontend/web-app` | React + Vite | 5173 | — |

Infra compartilhada: Redis (`:6379`) e RabbitMQ (`:5672`, painel em `:15672`).

## Como rodar localmente

Pré-requisitos: Docker e Docker Compose instalados.

```bash
# 1. Clone e entre na pasta
git clone <repo>
cd ticket-platform

# 2. Copie os .env.example para .env em cada serviço
./setup.sh

# 3. Suba tudo de uma vez
docker compose up --build
```

Isso sobe todos os bancos (um Postgres por serviço), Redis, RabbitMQ e todos
os serviços de aplicação, com hot-reload ativado (definido em
`docker-compose.override.yml`, aplicado automaticamente).

Depois de subir, verifique a saúde de cada serviço:

```bash
curl http://localhost:3001/health   # identity-service
curl http://localhost:3002/health   # catalog-service
curl http://localhost:3003/health   # inventory-service
curl http://localhost:3004/health   # order-service
curl http://localhost:3005/health   # payment-service
curl http://localhost:3006/health   # notification-service
curl http://localhost:3000/health   # gateway
```

Painel do RabbitMQ: http://localhost:15672 (usuário/senha: `guest`/`guest`)

Frontend: http://localhost:5173

### Subir só a infraestrutura (sem os serviços de aplicação)

Útil enquanto você desenvolve um serviço específico rodando localmente (fora
do Docker) e quer só os bancos/Redis/RabbitMQ no ar:

```bash
docker compose up postgres-identity postgres-catalog postgres-inventory \
  postgres-order postgres-payment redis rabbitmq
```

### Derrubar tudo

```bash
docker compose down          # mantém os volumes (dados dos bancos)
docker compose down -v       # remove também os volumes
```

## Estrutura do repositório

```
ticket-platform/
├── docker-compose.yml            # orquestração principal
├── docker-compose.override.yml   # hot-reload em dev (aplicado automaticamente)
├── setup.sh                      # copia .env.example -> .env
├── docs/architecture/            # decisões de arquitetura, diagramas
├── services/
│   ├── gateway/
│   ├── identity-service/
│   ├── catalog-service/
│   ├── inventory-service/
│   ├── order-service/
│   ├── payment-service/
│   └── notification-service/
└── frontend/
    └── web-app/
```

Cada serviço é isolado: seu próprio `package.json`, `Dockerfile`, e nenhum
import direto entre pastas de serviços diferentes. A comunicação acontece
só via HTTP ou mensageria, como em um sistema de microserviços de verdade.
