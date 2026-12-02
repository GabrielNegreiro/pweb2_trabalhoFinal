# API `/api/v1`

Respostas: `{success:true,data:...}` ou `{success:false,error:{code,message}}`. Status 200, 201, 400, 401, 403, 404, 409, 413, 415, 429, 500, 503. Operações de escrita exigem `X-Flo-Client: web`, JSON quando houver corpo. Cookie `flo_session` HttpOnly, SameSite Strict. Rotas de leitura não públicas precisam de sessão.

| Recurso | Métodos e caminhos | Acesso |
|---|---|---|
| Saúde | GET /health, /ready | público |
| Autenticação | POST /auth/login, /auth/register | público; cadastro sempre member |
| Sessão | GET /auth/me, POST /auth/logout | autenticado |
| Membros | GET /members, /members/:id | admin/trainer |
| Membros | POST /members, PATCH/DELETE /members/:id | admin |
| Perfil | GET/PATCH /members/me | member (PATCH somente telefone) |
| Treinos | GET /workouts, POST /workouts, PATCH/DELETE /workouts/:id | admin/trainer |
| Treinos | GET /workouts/me, GET /workouts/:id | membro próprio; detalhe também staff |
| Frequência | GET /checkins, DELETE /checkins/:id | staff |
| Frequência | GET /checkins/me, GET /checkins/:id, POST /checkins | member próprio; detalhe e POST também staff |
| Grade | GET /sessions, /courses, /plans | público |
| Reservas | GET /bookings | titular ou staff |
| Reservas | POST /bookings, DELETE /bookings/:id | titular |
| Produtos | GET /products, /products/:id | público |
| Produtos | POST /products, PATCH/DELETE /products/:id | admin |
| Pedidos | GET /orders | titular ou admin |
| Pedidos | POST /orders | member |
| Pedidos | PATCH /orders/:id | admin |
| Contato | POST /contacts | público |
| Contato | GET /contacts | admin |

Campos e restrições estão em `backend/src/shared/validation.ts`. O pedido recebe somente itens (id, option, quantity); servidor calcula valores em centavos e debita estoque dentro de transação. Reservas verificam capacidade e unicidade. O frontend usa a forma camelCase e papéis minúsculos; Prisma usa enum maiúsculo internamente.
