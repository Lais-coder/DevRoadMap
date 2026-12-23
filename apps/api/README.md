# Meu Foco API

Backend em **NestJS + Prisma + PostgreSQL** para o aplicativo Meu Foco.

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

## Produção (Neon e Render)

O banco fica no Neon e a API é publicada no Render pelo `render.yaml` da raiz. O passo a passo está em [docs/deploy.md](../../docs/deploy.md).

O build aplica as migrations (`prisma migrate deploy`) e roda o seed, que cria o primeiro administrador e não faz nada quando já existe um.

## Endpoints iniciais

- **Swagger UI:** `http://localhost:3333/docs`
- **Health check:** `GET /api/health`
- **Autenticação:** `POST /api/auth/login`, `GET /api/auth/me`. Não há cadastro público: as contas são criadas pelo admin. Depois de 5 erros em 15 minutos, o login responde `429`. Atrás de um proxy (hospedagem), defina `CLIENT_IP_HEADER` no `.env`.
- **Gestão de usuários (só admin):** `/api/admin/users`
- **Disciplinas e conteúdos (só usuário comum):** `/api/subjects` e `/api/subjects/topics`
- **Atividades (só usuário comum):** `/api/tasks` e `/api/tasks/batch`
- **Caderno de erros, revisões e metas (só usuário comum):** `/api/errors` e `/api/errors/goals`
- **Redações (só usuário comum):** `/api/essays`
- **Importação dos dados do aparelho (só usuário comum):** `/api/studies-import`

No Swagger, faça o login, copie o `accessToken` e use o botão **Authorize** para chamar as rotas protegidas.
