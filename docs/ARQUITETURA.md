# Arquitetura e pipeline

```text
Navegador (React + TypeScript)
       |
Nginx (SPA + proxy round-robin)
       |-----------------|
Express API1         Express API2
 cache local          cache local
       |-----------------|
 PostgreSQL 17 (Prisma, volume persistente)
```

1. Pino HTTP: ID, método, caminho sem query, status e duração, sem corpo/cookies.
2. Helmet: cabeçalhos de segurança; CORS: origens definidas.
3. Express JSON: parsing e limite 64 KiB.
4. Proteção de origem/header `X-Flo-Client`; cabeçalhos de resposta e no-store.
5. Router versionado: sessão opaca validada no banco nas rotas privadas, RBAC e propriedade; Zod strict valida e normaliza campos; senhas sem trim.
6. Operações via Prisma, transação de escrita e advisory lock global (simples para laboratório; limita vazão de escrita).
7. Not found e error handler: resposta uniforme, sem stack trace.

Cache de treinos por aluna ou grupo staff, TTL 30 s, limite 256 chaves; versão global incrementada na mesma transação de criação/edição/exclusão de treinos e exclusão de membro. Todas as réplicas leem versão antes do cache; leitura RepeatableRead evita misturar versões na mesma consulta. Não depende de Redis. Sessões persistidas (hash SHA-256 do token aleatório de 256 bits), validade 1 h, revogação no logout/desativação.
