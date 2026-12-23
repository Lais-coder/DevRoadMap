# DevRoadmap API

Backend em **NestJS + Prisma + PostgreSQL (Supabase)** para o aplicativo DevRoadmap.

## Desenvolvimento local (Docker)

O jeito mais rápido de rodar a API é com o PostgreSQL local do `compose.yaml` (porta **5433**, para não conflitar com outro Postgres na 5432). Na raiz do repositório:

```bash
cp apps/api/.env.example apps/api/.env   # já aponta para o banco local; preencha JWT_SECRET e ADMIN_*
npm run db:up            # sobe o Postgres (Docker Desktop precisa estar aberto)
npm run prisma:migrate   # cria as tabelas
npm run prisma:seed      # cria o primeiro admin
npm run api:dev          # http://localhost:3333/docs
```

- `npm run prisma:seed:demo` cria o usuário `demo@example.com` com dados de exemplo e mostra a senha (só em banco local; rodar de novo recria tudo). No app, os mesmos dados são carregados em *Configurações > Sistema*, em desenvolvimento.
- `npm run db:down` para o banco; os dados continuam no volume.
- `npm run db:reset` apaga **todos os dados locais** e sobe um banco vazio (rode as migrations e o seed de novo).

## Configuração com o Supabase (produção)

1. Copie o arquivo de exemplo de variáveis de ambiente (ou use o `.env` que você já tem):

```bash
cp apps/api/.env.example apps/api/.env
```

2. Comente as URLs do banco local e, no painel do **Supabase** (*Connect -> ORMs -> Prisma*), copie as strings de conexão e preencha no `apps/api/.env`:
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
- **Autenticação:** `POST /api/auth/login`, `GET /api/auth/me`. Não há cadastro público: as contas são criadas pelo admin. Depois de 5 erros em 15 minutos, o login responde `429`. Atrás de um proxy (hospedagem), defina `TRUST_PROXY_HOPS` no `.env`.
- **Gestão de usuários (só admin):** `/api/admin/users`
- **Disciplinas e conteúdos (só usuário comum):** `/api/subjects` e `/api/subjects/topics`
- **Atividades (só usuário comum):** `/api/tasks` e `/api/tasks/batch`
- **Caderno de erros, revisões e metas (só usuário comum):** `/api/errors` e `/api/errors/goals`
- **Redações (só usuário comum):** `/api/essays`
- **Importação dos dados do aparelho (só usuário comum):** `/api/studies-import`

No Swagger, faça o login, copie o `accessToken` e use o botão **Authorize** para chamar as rotas protegidas.
