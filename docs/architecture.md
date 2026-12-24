# Arquitetura do Meu Foco

> Documento vivo. Atualize as seções **Estado atual** e **Roadmap** sempre que uma etapa for concluída.
> Última atualização: 2026-12-22 (branch `feat/error-notebook-reviews`).

## 1. Visão do produto

O Meu Foco é um aplicativo mobile (com suporte a web via Expo) para organizar estudos, acompanhar o progresso e planejar a evolução profissional.

> O sistema se chamava **DevRoadmap**. O nome antigo continua, de propósito, no repositório, nos pacotes (`@devroadmap/*`), no banco local, nas chaves salvas no aparelho e nos ids dos temas: trocar esses dois últimos apagaria a sessão e a aparência dos usuários.

> [!IMPORTANT]
> **O sistema é multiusuário e fechado.** Várias pessoas vão usar o app, e cada uma vê **somente os próprios dados**. As contas são criadas **apenas por um administrador**; não há cadastro público. Toda funcionalidade nova precisa respeitar esse isolamento. Os detalhes estão na seção 5.1.

Módulos do app:

| Módulo | Rota (Expo Router) | Feature (`apps/mobile/src/features/`) |
| --- | --- | --- |
| Visão geral (dashboard) | `(tabs)/index` | `dashboard/` |
| Kanban de atividades | `(tabs)/kanban` | `dashboard/ActivityKanbanScreen` |
| Agenda (semana, lista do dia, a seguir e mês) | `(tabs)/week` | `week/` |
| Calendário mensal | `(tabs)/calendar` | `calendar/` |
| Páginas de estudo: UECE, Concurso, ENEM e Inglês | `(tabs)/uece`, `concurso`, `enem`, `ingles` | `tracks/TrackScreen` |
| Disciplinas e conteúdos | `(tabs)/subjects` | `subjects/` |
| Revisões | `(tabs)/reviews` | `reviews/` |
| Caderno de erros | aba das páginas de estudo (sem rota própria) | `errors/` |
| Modo estudo (cronômetro e tempo registrado) | aba das páginas de estudo (sem rota própria) | `study-timer/` |
| Links salvos (livros, provas e outros materiais) | aba das páginas de estudo (sem rota própria) | `links/` |
| Redações | `(tabs)/essays` | `essays/` |
| Metas de estudos (mensais, de todos os focos) | `(tabs)/goals` | `goals/` (dados no `ErrorsProvider`) |
| Configurações (aparência) | `(tabs)/settings` | `settings/` |
| Assistente (IA) | `(tabs)/assistant` | *placeholder, ainda não implementado* |

## 2. Estrutura do repositório

```text
apps/
  mobile/       App Expo 58 + React Native 0.88 + TypeScript + NativeWind (workspace @devroadmap/mobile)
  api/          Backend NestJS 11 + Prisma 6 + PostgreSQL (workspace @devroadmap/api)
docs/
  architecture.md   Este documento
  deploy.md         Publicação no Neon, no Render e na Vercel
render.yaml         API no Render (o banco fica no Neon; o frontend usa apps/mobile/vercel.json)
AGENTS.md           Guia rápido para agentes de IA
```

- Monorepo com **npm workspaces** (`apps/mobile`, `apps/api`). Os scripts da raiz delegam às workspaces (`npm run start`, `npm run api:dev`, `npm run typecheck` etc.).
- `packages/contracts` (tipos compartilhados entre mobile e API) **ainda não existe**. Por enquanto, os tipos do mobile (`*Types.ts`) e o schema Prisma são mantidos em sincronia manualmente (veja a seção 6).

## 3. Decisão arquitetural (atual)

```mermaid
flowchart LR
  M["App mobile (Expo)"] -- "HTTPS + Bearer JWT" --> A["API NestJS"]
  A -- "Prisma" --> DB[("PostgreSQL")]
  A -. "futuro" .-> IA["Provedor de IA"]
```

**Decisão:** o projeto usa um **backend próprio em NestJS** com autenticação própria (JWT + bcrypt). O banco é um **PostgreSQL gerenciado no Neon**, acessado pelo Prisma. A API fica no Render, e o frontend web, na Vercel ([deploy.md](deploy.md)).

> [!IMPORTANT]
> Esta decisão **substitui** a direção anterior deste documento, que previa o mobile acessando o Supabase diretamente com Supabase Auth (`auth.users`) e RLS. **Não** usar `supabase-js`, Supabase Auth nem RLS como mecanismo de autorização do app. A tabela `users` é própria (com `passwordHash`).

Motivos: centralizar regras de negócio e validação no servidor, manter chaves de IA fora do cliente e ter uma única camada de autorização.

Consequências:
- **A autorização acontece na API**: todo acesso ao banco filtra por `userId` do token (veja o padrão na seção 5).
- O Neon fecha as conexões quando dorme (5 minutos sem uso). O `PrismaService` troca as paradas há 4 minutos; sem isso, o primeiro pedido depois de uma pausa falharia.
- O mobile **nunca** fala com o banco diretamente.

## 4. Mobile (`apps/mobile`)

### Stack e convenções
- Expo SDK 58, Expo Router (rotas em `src/app/`), NativeWind/Tailwind, Reanimated, `lucide-react-native` para ícones.
- **Antes de usar APIs do Expo, leia `apps/mobile/AGENTS.md`**: consulte a documentação versionada e use `npx expo install` para adicionar dependências.
- Rotas ficam só em `src/app/`. Componentes compartilhados ficam em `src/components/`, as funcionalidades em `src/features/<feature>/` e o tema em `src/theme/`.
- Layout: `src/app/(tabs)/_layout.tsx` renderiza `ResponsiveAppLayout`, com sidebar recolhível no desktop/web e drawer no mobile.

### Padrão de cada feature
```text
features/<feature>/
  <feature>Types.ts      Tipos de domínio + metadados de UI (labels, cores, "next status")
  <feature>sApi.ts       Chamadas à API
  <feature>Storage.ts    Leitura defensiva do formato antigo (AsyncStorage), só para a importação
  <Feature>Provider.tsx  Context React: estado em memória + operações CRUD; única fonte de dados para as telas
  <Feature>Screen.tsx    Tela principal
  components/            Modais de formulário/detalhe, boards Kanban etc.
```
Os Providers de estudo ficam aninhados em `src/app/(tabs)/_layout.tsx`, nesta ordem: Subjects > Tasks > Errors > Essays > StudiesImport. As revisões não têm Provider próprio: usam o `ErrorsProvider`.

### Fonte
O app usa a Plus Jakarta Sans. Importe `Text` e `TextInput` de `src/components/AppText.tsx`, **nunca do `react-native`**, que não tem fonte padrão global. **O app não usa negrito**: a hierarquia vem do tamanho e da cor, e `font-extrabold` é só do logotipo. Cada peso é um arquivo (`src/theme/fonts.ts`) ligado a uma classe em `tailwind.config.js`; as outras classes de peso e `fontWeight` não têm efeito.

### Persistência atual
**Na conta, pela API:** todos os dados de estudo (disciplinas, conteúdos, atividades, questões com revisões, metas e redações). O Provider grava na API e só atualiza a tela com a resposta; não há cache local nem uso sem conexão. Use `useApi()` (`features/auth`): ele envia o token e volta para o login se a sessão for inválida.

**Só no aparelho (AsyncStorage):**

| Chave | Conteúdo |
| --- | --- |
| `@devroadmap/tasks/v1`, `subjects/v1`, `topics/v1`, `error-questions/v2` (ou `v1`), `error-monthly-goals/v1` e `essays/v1` | Formato antigo: lido só para importar para a conta, nunca apagado |
| `@devroadmap/studies-import/v1` | Qual conta importou as disciplinas, os conteúdos e as atividades do aparelho |
| `@devroadmap/notebook-import/v1` | Qual conta importou as questões, as metas e as redações do aparelho |
| `@devroadmap/studies-import-dismissed/v2` | Quais contas dispensaram a importação |
| `@devroadmap/study-reviews/v1` | Revisões de atividades (recurso removido): não é mais lido nem apagado |
| `@devroadmap/theme-settings/v1` | Cópia da aparência da conta (vale antes do login e sem conexão) |
| `@devroadmap/theme-sync/v1` | De qual conta é essa cópia e se falta enviar alguma troca |
| `@devroadmap/study-timer/v1/<userId>` | Cronômetro aberto do modo estudo (a sessão só vai para a API ao concluir) |
| `@devroadmap/task-view/v2` | Atividades do foco em resumo, quadro ou lista (padrão) |
| `@devroadmap/sidebar/v1` | Menu recolhido e grupos abertos ou fechados |
| `@devroadmap/study-clock-view/v1` | Aparência do cronômetro: números ou círculo |

**Importação dos dados antigos** (`features/import`): o app pergunta antes de levar os dados para a conta, porque o aparelho pode ter sido usado por outra pessoa. O id na API é derivado do usuário e do id local (`importId`), então repetir a importação não duplica. A importação só cria o que falta: não desfaz revisões feitas depois na conta. Quem já tinha importado a primeira parte só é perguntado sobre o caderno e as redações. Dados de exemplo só vão junto se algo da pessoa depender deles.

### Páginas de estudo (focos)
Cada foco (`StudyTrack`: `uece`, `concurso`, `enem`, `ingles`) tem uma página com resumo, modo estudo, atividades, links, caderno de erros (lista ou quadro) e desempenho (com a análise mensal). Não há caderno geral; "Revisões do dia" junta as questões de todos os focos.

- `Subject.tracks` é uma lista: a disciplina pode aparecer em várias páginas, com o mesmo progresso.
- Atividades, questões e redações têm um `track` opcional. Se definido, o item aparece só naquela página; sem ele, segue os focos da disciplina (redações não têm disciplina). A regra está em `belongsToTrack` (`tracks/trackTypes.ts`).
- Itens criados dentro de uma página já nascem com o foco dela.
- O foco é obrigatório ao registrar uma questão. As que ficam sem foco próprio e sem disciplina ligada a um foco (antigas, ou após excluir a disciplina) aparecem no `UnclassifiedNotice` para serem classificadas.
- Metas mensais têm `track`, e são criadas e excluídas só na tela "Metas de estudos", com filtro por foco. O Resumo de cada foco começa com as metas do mês dele, que podem ser marcadas ali. As antigas, sem foco, aparecem como "Geral" em qualquer filtro.

### Aparência na conta
- A conta é a fonte de verdade; o aparelho guarda uma cópia. Uma troca feita sem conexão fica pendente e vai para a conta na próxima abertura, antes de buscar.
- Se a conta nunca salvou (`savedAt` nulo), a aparência que já estava no aparelho vai para ela. Se a cópia era de outra pessoa, volta para o padrão.
- O admin não usa a rota: a aparência dele fica só no aparelho.

### Modo estudo (cronômetro)
- Há **um cronômetro por vez** por conta e aparelho (`StudyTimerProvider`). Ele guarda a hora de início, não um contador: continua contando fora da tela, em segundo plano ou após recarregar, até pausar.
- Concluir envia a sessão (`StudySession`) com foco, dia do início no fuso do aparelho e segundos sem as pausas (até 24 h). Se falhar, o cronômetro fica pausado para tentar de novo; `[userId, startedAt]` é único, então reenviar não duplica.
- Com um cronômetro aberto (rodando ou pausado), o menu e o topo do celular mostram foco e tempo (`OpenTimerIndicator`); o toque abre o modo estudo daquele foco.
- A tela cheia (`StudyFullscreen`) mostra só o cronômetro. No navegador usa também a tela cheia do próprio navegador, quando há suporte; com o tempo rodando, `expo-keep-awake` impede a tela de apagar.

### Caderno de erros e revisões (regras)
As revisões são **das questões do caderno**, não de atividades. **Quem aplica as regras é a API** (`apps/api/src/errors/error-schedule.ts`): o app envia a correção ou o resultado da revisão com o dia do aparelho (`today`, aceito com até 1 dia de diferença) e recebe a questão atualizada. O mobile mantém as mesmas funções em `errors/errorSchedule.ts` (agenda e dados de exemplo) — **mude os dois lados juntos** — e os indicadores em `errors/errorInsights.ts`.

1. **Registro:** erro, acerto no chute, insegurança ou dificuldade. A questão recebe um número e fica `pending`. O formulário é curto de propósito: o foco vem da página aberta (sem seletor), prova e link ficam em "Mais detalhes", e motivo e conteúdo são perguntados só na correção.
2. **Correção:** só é concluída com motivo, conteúdo, análise, resolução, aprendizado e estratégia preenchidos. Ao concluir, a questão vai para `studying` e nasce um ciclo de revisões em 1, 7, 15 e 30 dias.
3. **Revisões:** só podem ser registradas a partir da data programada. Um atraso empurra as seguintes, para manter o intervalo.
   - Dia 1: recordou, vai para `in_review`; não recordou, repete no dia seguinte (não conta como novo erro).
   - Dias 7, 15 e 30: acertou, fica `recovered`; errou, vira `recurrent`, sai do cronograma e precisa de nova correção, que inicia outro ciclo.
4. **Status é sempre consequência do fluxo**: não há troca manual (o quadro é só visualização).
5. **Domínio:** `recovered` + ciclo concluído + `canExplain` + `solvesSimilar`. Chutes e inseguranças ficam em acompanhamento até lá.
6. **Prioridade do conteúdo:** alta se houver questão não recuperada por falta de conteúdo ou com erro repetido; baixa se todas estiverem dominadas; média nos demais casos.

## 5. API (`apps/api`)

### Stack
NestJS 11, Prisma 6 (PostgreSQL), `class-validator`, Passport JWT, bcryptjs (12 rounds), Helmet, Swagger.

### Configuração (`src/main.ts`)
- Prefixo global `/api`. Swagger em `/docs`. Porta padrão `3333`.
- `ValidationPipe` global com `whitelist`, `forbidNonWhitelisted` e `transform`.
- CORS configurado por `CORS_ORIGIN` (lista separada por vírgula ou `*`).
- Variáveis de ambiente: veja `apps/api/.env.example` (`PORT`, `CORS_ORIGIN`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `DATABASE_URL`, `DIRECT_URL` para migrações (em produção, igual à `DATABASE_URL`), `ADMIN_NAME`/`ADMIN_EMAIL`/`ADMIN_PASSWORD` para o seed do primeiro admin).

### Módulos e endpoints
| Módulo | Endpoints | Status |
| --- | --- | --- |
| `health` | `GET /api/health` (testa o banco com `SELECT 1`) | ✅ |
| `auth` | `POST /api/auth/login`, `GET /api/auth/me` (sem cadastro público) | ✅ |
| `admin/users` | `GET/POST /api/admin/users`, `PATCH/DELETE /api/admin/users/:id`, `PATCH /api/admin/users/:id/password`, `PATCH /api/admin/users/:id/status` (veja a seção 5.1) | ✅ |
| `subjects` | `GET/POST /api/subjects`, `PATCH/DELETE /api/subjects/:id`, `POST /api/subjects/:subjectId/topics`, `GET /api/subjects/topics?subjectId=`, `PATCH/DELETE /api/subjects/topics/:topicId` | ✅ |
| `tasks` | `GET /api/tasks?date=&subjectId=&status=`, `POST /api/tasks`, `POST /api/tasks/batch` (tudo ou nada), `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id` | ✅ |
| `studies-import` | `POST /api/studies-import` (dados do aparelho; pode ser repetido) | ✅ |
| `essays` | `GET/POST /api/essays`, `PATCH/DELETE /api/essays/:id` | ✅ |
| `errors` (ErrorQuestion, ErrorReview, MonthlyGoal) | `GET/POST /api/errors`, `PATCH/DELETE /api/errors/:id`, `PUT /api/errors/:id/correction`, `POST /api/errors/:id/reviews/:reviewId` (409 se já registrada), `PUT /api/errors/:id/mastery`, `GET/POST /api/errors/goals`, `PATCH/DELETE /api/errors/goals/:goalId` | ✅ |
| `study-sessions` (StudySession) | `GET/POST /api/study-sessions`, `DELETE /api/study-sessions/:id` | ✅ |
| `saved-links` (SavedLink) | `GET/POST /api/saved-links`, `PATCH/DELETE /api/saved-links/:id` | ✅ |
| `settings` (UserSettings) | `GET/PUT /api/settings` (a linha padrão é criada com o usuário; `savedAt` nulo = nunca escolheu) | ✅ |

- `login` retorna `{ accessToken, user: { id, name, email, role, createdAt } }`. O payload do JWT é `{ sub, email, role, ver }`, mas o papel válido é sempre o lido do banco.
- `login` responde `429` depois de 5 erros em 15 minutos para o mesmo e-mail e rede (`auth/login-attempts.service.ts`, tabela `login_attempts`). Há também um limite de 30 erros por rede e de 50 por e-mail. Vale igual para e-mails sem conta; o acerto zera a contagem, e redefinir a senha pelo admin libera a pessoa.
- `JwtStrategy` confere em cada requisição se o usuário ainda existe (`401`), se está ativo (`403`) e se `ver` é igual a `User.tokenVersion` (`401`). Redefinir a senha aumenta a versão e encerra as sessões abertas. O decorator `@CurrentUser()` injeta `{ id, email, name, role }`.
- Autorização por papel: `@Roles(...)` + `RolesGuard` (`src/auth/`). Rotas de estudo usam `@Roles('user')`; as de gestão, `@Roles('admin')`.

### 5.1 Usuários, admin e isolamento de dados (multiusuário)

**Requisitos (decididos com a dona do produto em 2026-12-10):**
- O sistema é **fechado**: **não há cadastro público**. Somente o **admin** cadastra usuários.
- O admin define a senha do usuário. **O usuário não troca a própria senha**: se esquecer, o admin redefine.
- O admin pode **listar, cadastrar, editar nome/e-mail, redefinir senha, desativar/reativar e excluir** usuários. Excluir apaga todos os dados do usuário (cascade).
- A conta admin **serve só para gerenciar usuários**: não tem dados de estudo e não acessa as rotas de estudo.
- **Não existe promoção a admin** pela interface.
- Cada usuário comum vê **somente os próprios dados**.

#### Mudanças no banco (Prisma)
```prisma
enum UserRole {
  admin
  user
}

model User {
  // ...campos atuais
  role     UserRole @default(user)
  isActive Boolean  @default(true)
}
```

#### Primeiro admin (bootstrap)
- Criado por um **seed** (`prisma/seed.ts`, script `npm run prisma:seed`) que lê `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`. Se já existir um admin, o seed não faz nada (ele roda em toda publicação).
- Essas variáveis entram no `.env.example` com valores fictícios. Nunca commitar valores reais.

#### API
- **Remover** `POST /api/auth/register` (e o `RegisterDto`, reaproveitando as validações no DTO de criação do admin).
- `POST /api/auth/login`: só autentica se `isActive = true`. Com a senha correta e a conta desativada, retorna `403` ("Sua conta está desativada. Procure o administrador."). Com credenciais erradas, continua retornando `401` com a mensagem genérica. A resposta passa a incluir `role`.
- `GET /api/auth/me` também retorna `role`.
- `JwtStrategy`: rejeita usuários desativados ou removidos **a cada requisição**, para que o bloqueio valha na hora, mesmo com um token ainda válido. Passa a injetar `role` no `AuthenticatedUser`.
- Autorização por papel: decorator `@Roles(...)` + `RolesGuard`.
  - Rotas de estudo (`subjects`, `tasks`, `essays`, `errors`, `studies-import`, `study-sessions`, `saved-links` e `settings`): `@Roles('user')`.
  - Rotas de gestão: `@Roles('admin')`.
- Módulo `admin` (`src/admin/`), com todas as rotas exigindo `admin`:

| Método e rota | Ação | Body |
| --- | --- | --- |
| `GET /api/admin/users` | Lista os usuários comuns (sem `passwordHash`) | — |
| `POST /api/admin/users` | Cadastra um usuário (`role = user`) e cria o `UserSettings` padrão | `{ name, email, password }` |
| `PATCH /api/admin/users/:id` | Edita nome/e-mail | `{ name?, email? }` |
| `PATCH /api/admin/users/:id/password` | Redefine a senha | `{ password }` |
| `PATCH /api/admin/users/:id/status` | Desativa/reativa | `{ isActive }` |
| `DELETE /api/admin/users/:id` | Exclui o usuário e todos os dados dele | — |

- Regras de validação:
  - o nome deve ter de 2 a 100 caracteres;
  - o e-mail é normalizado (minúsculo e sem espaços) e é único (`409`, "Já existe uma conta cadastrada com este e-mail.");
  - a senha deve ter de 8 a 128 caracteres e é salva como hash bcrypt.
- As rotas de admin **só operam em usuários com `role = user`**. Um `:id` de admin retorna `404`, o que impede o admin de se excluir ou se desativar e de mexer em outro admin.
- Cada registro de estudo tem `userId`. A API sempre usa o `userId` **do token**, nunca um enviado pelo cliente.

#### Mobile
- Tela de **Login** em `src/app/(auth)/login.tsx`. **Não há tela de cadastro público.** O login mostra uma mensagem do tipo "Solicite seu acesso ao administrador".
- `AuthProvider` (`src/features/auth/`) com `user` (incluindo `role`), `token`, `signIn`, `signOut` e restauração da sessão via `/auth/me`.
- O token é salvo com `expo-secure-store`, nunca no AsyncStorage.
- Navegação por papel:
  - sem sessão, vai para `(auth)/login`;
  - `role = user` vai para `(tabs)`, o app de estudos;
  - `role = admin` vai para `(admin)`, uma área separada, sem acesso às abas de estudo.
- Área `(admin)`: lista de usuários (nome, e-mail, status), cadastro, edição, redefinição de senha, ativar/desativar e excluir (com modal de confirmação avisando que todos os dados serão apagados). Reaproveite os componentes visuais existentes (`AnimatedModal`, `ConfirmActionModal`, tema).
- Logout limpa o token **e todo o estado em memória dos Providers**.
- Se a API responder `401` ou `403` (sessão expirada ou conta desativada), o app faz logout e mostra a mensagem em português.

Fora do escopo por enquanto: autoatendimento de senha (troca ou recuperação pelo próprio usuário), confirmação de e-mail, refresh token e múltiplos admins.

> [!WARNING]
> Não guarde dados de estudo no aparelho: o isolamento por usuário depende de eles ficarem só na API. Se for preciso algum cache local, separe as chaves por usuário (por exemplo, `@devroadmap/<userId>/tasks/v1`).

### Padrão obrigatório para novos módulos (siga `tasks/` e `subjects/` como referência)
1. Crie `<modulo>.module.ts`, `.controller.ts`, `.service.ts` e `dto/` (Create + Update via `PartialType`). Registre o módulo em `app.module.ts`.
2. Controller com `@UseGuards(JwtAuthGuard, RolesGuard)`, `@Roles('user')` (rotas de estudo), `@ApiBearerAuth()` e `@ApiTags`. Sempre receba `@CurrentUser() user` e repasse `user.id` ao service.
3. **Toda query filtra por `userId`.** Para editar ou excluir, use um `assert<Entity>Ownership(userId, id)` (`findFirst({ where: { id, userId } })`, lançando `NotFoundException`).
4. Valide as relações (subject, topic, task) também por `userId` (veja `assertValidRelations` em `tasks.service.ts`).
5. Normalize strings opcionais (`trim`; vazio vira `undefined`/`null`). Mensagens de validação e de erro ficam **em português**.
6. Mantenha os limites de tamanho e formato iguais aos do formulário mobile correspondente.

### Banco de dados (`prisma/schema.prisma`)
Modelos: `User`, `UserSettings`, `Subject`, `Topic` (hierárquico via `parentId`), `StudyTask`, `Essay`, `ErrorQuestion`, `ErrorReview`, `MonthlyGoal`, `StudySession`, `SavedLink`. Todos têm `userId` com `onDelete: Cascade` e índices por `userId`. Datas do cronograma são `String` (`YYYY-MM-DD`, horário `HH:mm`) para bater com o mobile.

> [!WARNING]
> As migrations estão em `prisma/migrations/` (`init`, `add_user_role_and_status`, `rebuild_error_notebook`, `add_study_tracks`, `add_study_sessions`, `add_settings_saved_at` e `add_saved_links`). Em desenvolvimento, use o Postgres local do `compose.yaml` (`npm run db:up`, porta 5433); o passo a passo está em `apps/api/README.md`. Em produção, o banco é o Supabase.

## 6. Contrato mobile ↔ API

- Os enums do Prisma usam os **mesmos valores string** que os tipos do mobile (`todo | doing | done`, `not_started | in_progress | completed | review` etc.). Ao mudar um lado, mude o outro.
- O ID oficial é sempre o do servidor (`cuid()`, ou derivado na importação).
- Os campos opcionais no mobile são `undefined`. A API retorna `null`. O client HTTP converte `null` em `undefined`. Para limpar um campo, envie `null`.

## 7. Estado atual e roadmap

**Concluído**
- [x] Mobile: todas as telas listadas na seção 1 (exceto Assistente), temas, animações e layout responsivo, com persistência local.
- [x] API: fundação (config, Prisma, Swagger, health), autenticação JWT e CRUD de subjects/topics e tasks (branch `feat/api-foundation`), com a migration inicial.
- [x] API: correções de revisão (branch `fix/api-review-fixes`): ciclo na hierarquia de conteúdos, validação dos filtros de `GET /tasks` e conteúdo sem disciplina em atividades.
- [x] **API: admin e gestão de usuários** (seção 5.1, branch `feat/api-admin-users`): `role`/`isActive`, seed do admin, `register` público removido, `RolesGuard` e módulo `admin/users`.
- [x] **Mobile: login e logout** (branch `feat/mobile-login`): client HTTP (`src/services/api/apiClient.ts`, `EXPO_PUBLIC_API_URL`), `AuthProvider` com restauração da sessão via `/auth/me`, token no `expo-secure-store` (na web, `localStorage`, porque o secure-store não suporta web), tela `(auth)/login`, navegação por papel com `Stack.Protected` e botão "Sair" no menu. Os Providers de estudo ficam em `(tabs)/_layout.tsx` com `key={user.id}` e são desmontados no logout.
- [x] **Mobile: área admin com lista e cadastro de usuários** (branch `feat/mobile-admin-users`): `features/admin/` (`AdminHomeScreen`, `CreateUserModal`, `adminUsersApi.ts`). Erros `401`/`403` fazem logout com a mensagem da API.
- [x] Banco local com Docker (`compose.yaml`, porta 5433, branch `chore/local-docker-db`): migrations e seed aplicados; login, gestão de usuários, rotas de estudo e as 3 correções validados de ponta a ponta.
- [x] **Caderno de erros e revisões refeitos** (branch `feat/error-notebook-reviews`): registro, diagnóstico, correção, revisões programadas, desempenho semanal e análise mensal (regras na seção 4). Schema Prisma sincronizado; os endpoints ainda não existem.
- [x] **Páginas de estudo por foco** (mesma branch): UECE, Concurso, ENEM e Inglês, com `tracks`/`track` no mobile, no schema e nas rotas de `subjects` e `tasks`. Também: "Questões para hoje" na visão geral, correção em três passos e progresso das revisões no cartão.
- [x] **Caderno de erros dentro de cada página de estudo** (mesma branch): a página geral e a rota `/errors` saíram, "Revisões" virou "Revisões do dia" e as metas passaram a ser por foco.
- [x] **Dados de exemplo** (mesma branch, só desenvolvimento): no app, Configurações > Sistema > "Carregar dados de exemplo" (`features/demo/`, sem tocar nos registros do usuário); no banco local, `npm run prisma:seed:demo` recria só a conta `demo@example.com`. Os dois caminhos usam os mesmos ids, então não duplicam.
- [x] **Mobile: disciplinas, conteúdos e atividades pela API** (branch `feat/mobile-remote-studies`): Providers remotos, importação dos dados do aparelho (`POST /studies-import`), criação em lote (`POST /tasks/batch`) e limites da API iguais aos do formulário. Excluir um conteúdo exclui os subconteúdos.
- [x] **Caderno de erros, metas e redações na conta** (branch `feat/mobile-remote-notebook`): módulos `errors` e `essays` na API, com as regras do caderno no servidor; Providers remotos no mobile e importação dos dados do aparelho. Todos os dados de estudo ficam isolados por usuário.
- [x] **Mobile: gestão completa de usuários** (branch `feat/mobile-admin-manage-users`): tocar no usuário abre o `ManageUserModal`, uma janela única com um passo por ação (editar, redefinir senha, desativar/reativar e excluir com aviso).
- [x] **Nova fonte e Agenda refeita** (branch `feat/mobile-agenda-layout`): Plus Jakarta Sans em todo o app; "Cronograma de estudos" virou "Agenda", com filtro por foco, faixa da semana, cartão "A seguir" e mês com a contagem de atividades. O `AgendaPanel` (semana + lista do dia) e o `useTaskActions` (criar, ver, editar, concluir e excluir) são compartilhados com a Visão geral.
- [x] **Metas centralizadas** (mesma branch): tela "Metas de estudos" no menu Acompanhamento; as metas saíram das páginas de cada foco.
- [x] **Metas do mês em cada foco** (branch `feat/mobile-track-goals`): cartão no início do Resumo do foco, com atalho para a tela de metas já filtrada.
- [x] **Registro de questão mais curto** (branch `feat/mobile-question-form`): sem seletor de foco nem motivo do erro; só as disciplinas do foco aparecem.
- [x] **Atividades sem seletor de conteúdo** (mesma branch): o formulário só pergunta a disciplina. Atividades e redações criadas na página de um foco (ou na Agenda filtrada) também não perguntam o foco. O `topicId` continua no modelo e vem preenchido ao criar a atividade a partir de um conteúdo em Disciplinas.
- [x] **Formulário de atividade mais curto** (branch `feat/mobile-task-form`): descrição e link em "Mais detalhes" (`components/DetailsToggle`), só as disciplinas do foco (`getSubjectOptions`), disciplina, horário e duração em selects ancorados no campo (`components/SelectField`; horário e duração com números de rolar, `WheelPicker`) e resumo dos dias só com mais de um marcado.
- [x] **Botões escondidos nas janelas** (branch `fix/mobile-modal-buttons`): a altura máxima em `%` valia para o conteúdo, não para a tela, e cortava o fim. Use sempre o `ModalPanel` (`errors/components/ErrorUi`), com os botões fora da rolagem, e `colors.placeholder` nos campos.
- [x] **Temas rosa e lilás** (branch `feat/mobile-pink-lilac-themes`): cada um em versão clara e escura, em `theme/themeCatalog.ts`. Tema novo precisa de contraste mínimo de 4,5:1 nos textos.
- [x] **Modo estudo** (branch `feat/study-mode`): aba com cronômetro grande em cada foco, em números ou em círculo animado (uma volta por minuto), totais de hoje, da semana e geral e últimas sessões (regras na seção 4).
- [x] **Aviso de cronômetro aberto e tela cheia** (branch `feat/study-timer-indicator`).
- [x] **Aparência na conta** (branch `feat/account-settings`): `GET/PUT /api/settings` e `AccountSettingsSync`, que envia cada troca e busca a da conta ao abrir ou voltar para o app (regras na seção 4).
- [x] **Visualizar atividade no foco** (branch `fix/track-task-view`): tocar no card abre o `StudyTaskDetailModal`, como na Agenda; editar fica no lápis ou dentro da janela.
- [x] **Links de cada foco** (branch `feat/track-links`): aba para guardar links de livros, provas e outros materiais, com busca. Só `http(s)`, com a mesma validação do link das atividades; sem nome, vale o site do link.
- [x] **Atraso na busca** (branch `feat/search-delay`): as listas filtram 300 ms depois da última letra. Campo de busca novo usa `components/useSearchText`; filtros de toque continuam na hora.
- [x] **Menu mantém o estado** (branch `fix/sidebar-state`): grupos recolhidos e barra lateral recolhida não voltam ao padrão ao trocar de tela nem ao recarregar (`components/useSidebarState`).
- [x] **Quadro de atividades no foco** (branch `feat/track-task-board`): a aba Atividades alterna entre lista (padrão) e quadro. No quadro (`tasks/components/TaskStatusBoard`), arrastar o card muda o status: com mouse, na hora; com o dedo, segurando antes. Dentro da coluna, a ordem é por data.
- [x] **Quadros padronizados** (mesma branch): todos usam `components/KanbanBoard` (arraste, rolagem na borda, volta do card se a API falhar) e `KanbanCard`: focos, "Quadro de atividades", disciplina, redações e caderno de erros. Quadro novo deve usar o mesmo componente. O caderno de erros não recebe `onMove`, porque o status vem do fluxo. No quadro do menu, soltar o card em um dia muda a data.
- [x] **Limite de tentativas de login** (branch `feat/login-attempt-limit`): contagem no banco, para valer entre reinícios e instâncias da API (regras na seção da API).
- [x] **Redefinir a senha encerra as sessões** (branch `feat/end-sessions-on-reset`): `User.tokenVersion` vai no token; tokens de antes dessa versão continuam valendo até a próxima redefinição.
- [x] **Limpeza de código e medição de requisições** (branch `chore/code-cleanup`): abrir o app faz 10 pedidos (`/auth/me`, `/settings` e 8 listas, em paralelo); trocar de tela não faz nenhum, porque os dados ficam nos Providers. Cada gravação é um pedido, e voltar ao app busca só `/settings`. Na web, o navegador guarda a verificação de CORS por até 2 horas (`maxAge` em `main.ts`).
- [x] **Concluídas somem na virada da semana** (mesma branch): listas e quadros usam `week/agendaUtils.withoutPastWeeksDone`, que considera a data planejada e `StudyTask.completedAt`. Nada é apagado: as antigas continuam no calendário, na agenda, nos totais e no quadro do menu ao voltar semanas. As atrasadas não somem.
- [x] **Preparo da publicação** (branch `chore/deploy-render-vercel`): `render.yaml`, `apps/mobile/vercel.json` e `docs/deploy.md`. O Supabase deixou de ser o banco de produção.
- [x] **Novo nome e nova logo** (branch `feat/rebrand-meu-foco`): "Meu Foco", com o livro e o ponto de foco. Nome, símbolo e frase ficam em `components/Brand`; os PNGs de `assets/` usam o mesmo desenho.
- [x] **Publicado** em 23/12/2026: site na Vercel e API e banco no Render (endereços em [deploy.md](deploy.md)). O limite de login passou a ler o IP de `CF-Connecting-IP` (branch `fix/login-limit-client-ip`), porque contar proxies não funcionou no Render.
- [x] **Banco no Neon** (branch `chore/neon-database`): plano gratuito no lugar do Postgres pago do Render, `/api/health/live` sem consulta ao banco e cópia no computador com `npm run db:backup`.
- [x] **Site instalável** (branch `feat/installable-web-app`): `apps/mobile/public/` tem o `manifest.json`, os ícones e o `index.html` (cópia do modelo do Expo; confira ao atualizar o SDK). Sem service worker, de propósito: o app precisa de internet, e o cache prenderia versões antigas. `theme/useBrowserThemeColor` pinta a barra do sistema com a cor do tema.
- [x] **Saudação com o nome** (branch `feat/greeting-name-and-mascot`): a Visão geral cumprimenta pelo primeiro nome e acompanha a hora com o app aberto (`components/useNow`). O aviso sobre os itens “Em breve” saiu do menu, e o botão de tema passou do rodapé para o topo da barra lateral (no celular, fica só no cabeçalho). Em Configurações, dá para trocar a logo do menu por uma imagem própria (`components/menuImage`, só na web): ela fica só no aparelho, por conta, e não deve entrar no repositório.
- [x] **Atividades iguais no menu e nos focos** (branch `feat/track-activities-board`): `dashboard/components/ActivitiesPanel` (resumo, quadro por dia ou semana e lista com filtros) é a mesma tela no "Quadro de atividades" e na aba Atividades. Com `track`, mostra e cria só as do foco. Mudanças em um lugar valem para os dois. Na Visão geral, o Progresso geral passou para baixo da agenda, na largura toda.

**Próximos passos (em ordem sugerida)**
1. [ ] Assistente de IA: a chamada ao provedor fica só na API, e o mobile recebe respostas estruturadas.
2. [ ] Avaliar `packages/contracts` para compartilhar tipos.

**Pendências conhecidas**
- Não há testes automatizados (nem no mobile, nem na API).

## 8. Assistente (planejado)

- A IA interpreta as solicitações. **A API valida e executa** as operações, e o modelo não tem acesso direto ao banco.
- Operações de escrita mostram uma prévia e exigem confirmação do usuário.
- As chaves do provedor de IA existem só no servidor.

## 9. Decisões de segurança

- Nunca incluir chaves de IA, senhas, `JWT_SECRET`, nem `DATABASE_URL` no app. Variáveis `EXPO_PUBLIC_*` são embutidas no cliente.
- Senhas apenas como hash bcrypt. O login responde com uma mensagem genérica ("E-mail ou senha inválidos"), leva o mesmo tempo com ou sem conta e limita as tentativas.
- Autorização por `userId` em toda operação da API e por papel (`admin`/`user`) via `RolesGuard`. Usuários desativados são bloqueados a cada requisição. Validação de UI não substitui validação no servidor.
- As credenciais do admin inicial (`ADMIN_*`) ficam só no `.env` do servidor.
- Não tratar mensagens nem saídas do modelo de IA como comandos confiáveis.
- `.env` nunca é commitado (só o `.env.example`).

## 10. Fluxo de branches

- `main`: versão estável. `dev`: integração, criada a partir de `main`.
- Branches de tarefa saem de `dev` (`feat/`, `fix/`, `chore/`, `docs/`), são publicadas no GitHub e entram por pull request em `dev`.
- Promover `dev` para `main` só após validar o incremento.
