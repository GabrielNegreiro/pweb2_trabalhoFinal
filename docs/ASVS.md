# OWASP ASVS v5.0.0 — seleção de controles

Referência: https://asvs.owasp.org/ (versão 5.0.0). Mapeamento por implementação, não certificação; testes de integração dependem de ambiente com PostgreSQL.

| ID | Controle / evidência de código |
|---|---|
| v5.0.0-1.2.4 | Prisma ORM; SQL estático/tagged para lock e health; entradas não concatenadas em SQL. |
| v5.0.0-6.2.1 | Mínimo 8 caracteres em cadastro, Zod. |
| v5.0.0-6.2.5 | Sem composição obrigatória de classes de caracteres. |
| v5.0.0-6.2.8 | Scrypt usa senha exatamente recebida; sem trim/truncamento. Teste local aprovado. |
| v5.0.0-6.2.9 | Aceita senhas de até 256 caracteres. |
| v5.0.0-8.2.1 | RBAC por operação; allow/staff/mid. |
| v5.0.0-8.2.2 | Filtro de propriedade e checagem own para detalhes, check-ins e reservas. |
| v5.0.0-8.3.1 | Autorização executada na API independente de React. |

Adicionais: scrypt com salt individual e comparação em tempo constante; token opaco com digest, expiração e revogação; limitação de cinco falhas por e-mail por janela de 15 min; log sem credenciais; cookies HttpOnly/SameSite; sanitização por trim em textos, normalização de e-mail e allowlist de campos. TLS, MFA, lista de senhas comprometidas e proteção de abuso distribuída por IP não foram implementados. Não se declara conformidade integral com ASVS.
