# Flo Studio — Trabalho Final PWeb II / UFPI

Sistema de academia feminina: frontend React/TypeScript original integrado a API REST Node.js/TypeScript/Express 5, PostgreSQL 17 + Prisma 7, Zod, Pino/pino-http, Helmet, Vitest/Supertest. A base anexada foi estendida; versões exatas do backend mantidas em `backend/package.json` e lockfile. Não há Python, SQLite ou API simulada.

## Execução recomendada (Windows / VS Code)

1. Instale Node.js 22.16+ (para testes locais) e Docker Desktop com WSL2; inicie o Docker Desktop.
2. Extraia o ZIP e abra a pasta `flo-studio` (que contém `docker-compose.yml`).
3. No PowerShell: `Copy-Item .env.example .env` (opcional para a demonstração).
4. `docker compose up --build -d` (primeira execução precisa de internet para imagens e npm).
5. `docker compose ps -a` — `migrate` deve terminar com código 0 e API1/API2 devem ficar healthy. Se houver erro: `docker compose logs migrate api1 api2 frontend`.
6. Abra http://localhost:8080. Acesse `/entrar` e teste os perfis abaixo.

| Perfil | E-mail | Senha acadêmica |
|---|---|---|
| Aluna | aluna@flostudio.com | FloStudio2026!Demo |
| Instrutora | treinadora@flostudio.com | FloStudio2026!Demo |
| Administradora | admin@flostudio.com | FloStudio2026!Demo |

O serviço `migrate` aplica as migrações e executa o seed idempotente antes das réplicas. O PostgreSQL permanece em volume mesmo após `docker compose down`. **`docker compose down -v` apaga os dados**; use apenas se quiser reiniciar o ambiente descartável. Para atualizar: `docker compose up --build -d`. Para checar disponibilidade: `curl.exe http://localhost:8080/api/v1/ready`.

## Execução sem container da API/frontend

Na raiz, `docker compose up -d postgres` (ou configure PostgreSQL 17 local na porta 5433). Em outro terminal: `cd backend`; `Copy-Item .env.example .env`; `npm ci`; `npm run prisma:generate`; `npm run prisma:deploy`; `npm run build`; `npm run seed`; `npm run dev`. Em outro: `cd frontend`; `npm ci`; `npm run dev`. Acesse http://localhost:5173. O Vite encaminha `/api/v1` à porta 3000. Para Linux/macOS substitua Copy-Item por cp.

## Testes e demonstração

- Backend: `cd backend; npm run prisma:generate; npm run typecheck; npm test` (Vitest/Supertest, testes de infraestrutura do repositório).
- Frontend: `cd frontend; npm run typecheck; npm run build`.
- Integração com banco e duas réplicas, da raiz após subir o Compose: `node tests/integration.mjs`. Use somente ambiente de demonstração descartável: cria registros e limpa parte deles. Exercita autenticação, autorização, CRUD, check-in, reserva, pedido transacional, contato, cache e cabeçalho de instância.
- Balanceamento: no PowerShell, `1..8 | ForEach-Object { (Invoke-WebRequest http://localhost:8080/api/v1/health).Headers['X-Instance'] }`. Deve alternar api1/api2. Cache: em `/workouts` autenticado, observe `X-Flo-Cache` no painel Network do navegador. Após alteração do treino, ambas as réplicas devem refletir os dados novos.
- Persistência: crie um cadastro, `docker compose down`, `docker compose up -d`, consulte novamente.

## Arquitetura

`frontend/` (React/Vite, Nginx) → `backend/` (Express 5, `/api/v1`) em duas réplicas → PostgreSQL. Nginx faz round-robin; sessões opacas e versão de cache ficam no banco. Migrações Prisma preservam a inicial e adicionam a extensão Flo. `src/modules` separa domínios; `studio.shared.ts` fornece autenticação, RBAC, transação e cache; `shared/validation.ts` faz validação estrita e sanitização.

## Escopo e segurança

Demonstração local HTTP. Para uso real: volume novo, `FLO_DEMO=0`, `VITE_DEMO_ACCOUNTS=false`, `FLO_ADMIN_EMAIL`, `FLO_ADMIN_PASSWORD` forte (15+ caracteres), senha de banco própria (URL-encode quando necessário), HTTPS real e `FLO_SECURE_COOKIE=1`; não exponha PostgreSQL. Alterar o modo não apaga as contas já existentes. Planos e modalidades têm conteúdo informativo; grade recorrente sem calendário por data; pedidos sem pagamento real (como na interface original); sem envio externo de mensagens. O menu de gestão ganha acesso a mensagens persistidas. A sacola é local até o pedido. Consulte `docs/` e o relatório para detalhes e limitações de validação.

Repositório de referência: https://github.com/GabrielNegreiro/pweb2_trabalhoFinal (publique o código na branch da equipe; não houve push automático).
