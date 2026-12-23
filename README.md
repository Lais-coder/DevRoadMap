# Meu Foco

Aplicativo mobile para organizar estudos, acompanhar o progresso e planejar a evolução profissional na área de tecnologia.

## Estado do projeto

- **Mobile** (Expo + React Native + TypeScript): telas de dashboard, semana, calendário, disciplinas, revisões, caderno de erros, redações e configurações funcionando, com login e os dados de estudo salvos na conta pela API.
- **API** (NestJS + Prisma + PostgreSQL): fundação, autenticação JWT, gestão de usuários e rotas de disciplinas/conteúdos, atividades, caderno de erros e redações.
- **Assistente de IA**: planejado.

Detalhes, decisões e roadmap: [docs/architecture.md](docs/architecture.md). Agentes de IA: comecem por [AGENTS.md](AGENTS.md).

## Requisitos

- Node.js LTS
- npm

## Executar o app mobile

Na raiz do repositório:

```bash
npm install
npm run start
```

O Expo abrirá o menu para iniciar no emulador ou no Expo Go. Também há comandos para cada plataforma:

```bash
npm run android
npm run ios
npm run web
npm run typecheck
```

## Executar a API

Veja [apps/api/README.md](apps/api/README.md). Em desenvolvimento: `npm run db:up`, `npm run prisma:migrate`, `npm run prisma:seed` e `npm run api:dev`.

O app exige login, então **a API precisa estar rodando** para entrar. O app procura a API em `http://localhost:3333/api`. Para o emulador Android ou um celular físico, crie `apps/mobile/.env` a partir do `.env.example` e ajuste `EXPO_PUBLIC_API_URL`.

## Publicar

Banco no Neon, API no Render e frontend na Vercel: [docs/deploy.md](docs/deploy.md).

## Organização

```text
apps/
  mobile/       Aplicativo Expo, React Native e TypeScript
  api/          Backend NestJS + Prisma + PostgreSQL
docs/
  architecture.md
  deploy.md     Publicação no Neon, no Render e na Vercel
AGENTS.md       Guia para agentes de IA
```

O repositório usa npm workspaces (`apps/mobile` e `apps/api`).

## Fluxo GitHub

- `main` é a linha estável.
- `dev` é a linha de integração e parte de `main`.
- Branches de trabalho partem de `dev`, são publicadas no GitHub e integradas por pull request para `dev`.
- Use nomes descritivos com prefixos como `feat/`, `fix/`, `chore/` e `docs/`.

## Arquitetura e segurança

Consulte [docs/architecture.md](docs/architecture.md) para os limites entre mobile, API, banco e assistente, além das decisões de segurança.
