# Guia para agentes de IA

Leia antes de qualquer alteração:

1. **[docs/architecture.md](docs/architecture.md)**: decisões, estado atual, padrões obrigatórios e roadmap. É a fonte de verdade do projeto.
2. **[apps/mobile/AGENTS.md](apps/mobile/AGENTS.md)**: regras específicas do Expo (consultar a documentação versionada, usar `npx expo install`).
3. **[apps/api/README.md](apps/api/README.md)**: como configurar e rodar a API.

## Resumo em 30 segundos
- App de organização de estudos **multiusuário e fechado**: as contas são criadas **só pelo admin** (não há cadastro público) e cada usuário vê só os próprios dados. O admin só gerencia usuários e não tem dados de estudo. Monorepo npm com `apps/mobile` (Expo/React Native/NativeWind) e `apps/api` (NestJS + Prisma + PostgreSQL).
- O mobile já faz **login/logout pela API** (token no `expo-secure-store`; na web, `localStorage`) e separa as áreas por papel com `Stack.Protected`. **Todos os dados de estudo ficam na API**; no aparelho ficam só uma cópia da aparência, o cronômetro aberto e a cópia antiga usada na importação.
- A área admin do mobile lista, cadastra, edita, redefine senha, ativa/desativa e exclui usuários (veja a seção 5.1 da arquitetura).
- A API tem autenticação JWT própria (sem cadastro público), papéis `admin`/`user` com `RolesGuard`, gestão de usuários em `/api/admin/users` e CRUD de subjects/topics, tasks, essays, errors (com revisões e metas; as regras do caderno são aplicadas no servidor), study-sessions, saved-links e settings (aparência).
- **Não** usar Supabase Auth, RLS nem `supabase-js`. Produção: banco no Neon, API no Render, frontend na Vercel ([docs/deploy.md](docs/deploy.md)).

## Regras
- Textos de UI, mensagens de validação e erros da API ficam em **português (pt-BR)**.
- Toda query da API filtra pelo `userId` do token. As rotas de estudo exigem `role = user`, e as de gestão, `role = admin`.
- Mantenha enums e tipos do mobile (`*Types.ts`) iguais ao `schema.prisma`.
- Antes de concluir uma tarefa, rode `npm run typecheck` e `npm run lint` na raiz.
- **Ao concluir uma etapa, atualize a seção "Estado atual e roadmap" de `docs/architecture.md`.**
- Trabalhe em branches `feat/`, `fix/`, `chore/` ou `docs/` a partir de `dev`.
