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

3. Crie as tabelas no banco executando a migração inicial na raiz do repositório:

```bash
npm run prisma:migrate
```

4. Inicie a API em modo desenvolvimento:

```bash
npm run api:dev
```

## Endpoints iniciais

- **Swagger UI:** `http://localhost:3333/docs`
- **Health check:** `GET /api/health`
- **Autenticação:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Disciplinas e conteúdos:** `/api/subjects` e `/api/subjects/topics`
- **Atividades:** `/api/tasks`
