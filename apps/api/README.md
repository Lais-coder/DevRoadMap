# DevRoadmap API

Backend em **NestJS + Prisma + PostgreSQL (Supabase)** para o aplicativo DevRoadmap.

## Configuração inicial (Supabase)

1. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp apps/api/.env.example apps/api/.env
```

2. No painel do **Supabase** (*Connect -> ORMs -> Prisma*), copie as strings de conexão e preencha no `apps/api/.env`:
   - `DATABASE_URL`: URL do *Transaction Pooler* (`?pgbouncer=true&connection_limit=1`)
   - `DIRECT_URL`: URL direta/sessão usada pelo Prisma para executar migrações
   - `JWT_SECRET`: gere uma string longa e aleatória (mínimo 32 caracteres)
   - `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`: dados do primeiro administrador

3. Crie as tabelas no banco aplicando as migrations (na raiz do repositório):

```bash
npm run prisma:migrate
```

4. Crie o primeiro administrador. O seed é idempotente: se o e-mail já existir, não duplica.

```bash
npm run prisma:seed
```

5. Inicie a API em modo desenvolvimento:

```bash
npm run api:dev
```

## Endpoints iniciais

- **Swagger UI:** `http://localhost:3333/docs`
- **Health check:** `GET /api/health`
- **Autenticação:** `POST /api/auth/login`, `GET /api/auth/me`. Não há cadastro público: as contas são criadas pelo admin.
- **Gestão de usuários (só admin):** `/api/admin/users`
- **Disciplinas e conteúdos (só usuário comum):** `/api/subjects` e `/api/subjects/topics`
- **Atividades (só usuário comum):** `/api/tasks`

No Swagger, faça o login, copie o `accessToken` e use o botão **Authorize** para chamar as rotas protegidas.
