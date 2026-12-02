# Arquitetura atual

Consulte `../../docs/ARQUITETURA.md` para a arquitetura final. A infraestrutura inicial foi preservada; rotas antes vazias agora implementam os domínios, com `studio.shared.ts` para transação, autenticação, autorização e cache. O PostgreSQL permanece compartilhado pelas duas réplicas.
