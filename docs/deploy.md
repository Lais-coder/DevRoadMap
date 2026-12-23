# Publicação

- **Banco:** PostgreSQL 17 no Neon.
- **API:** Render, pelo [render.yaml](../render.yaml).
- **Frontend (web):** Vercel, pelo [apps/mobile/vercel.json](../apps/mobile/vercel.json).

Em produção: site em <https://meufoco-app.vercel.app> e API em <https://meufoco-api.onrender.com>.

Senhas e segredos são preenchidos só nos painéis. Nunca os coloque no repositório.

## Custos (preços vistos em 23/12/2026)

| Item | Plano | Preço por mês |
|---|---|---|
| Banco | Neon Free: 1 GB e 100 CU-hora (cerca de 400 horas ligado) | US$ 0 |
| API | Render `free` | US$ 0 |
| Frontend | Vercel Hobby | US$ 0 |

- **Não use o Postgres gratuito do Render com dados reais:** ele vence 30 dias depois de criado e, passados mais 14 dias, é apagado. Também não tem backup.
- A API gratuita dorme após 15 minutos sem uso, e o primeiro acesso seguinte leva cerca de 1 minuto. Para evitar isso, troque o `plan` da API por `0.5c-512mb` (US$ 7 por mês).
- O Neon dorme após 5 minutos sem uso e acorda sozinho. Se as horas do mês acabarem, o banco para até o mês seguinte, sem perder dados. Por isso o Render confere `/api/health/live`, que não consulta o banco; não aponte monitores para `/api/health`.

## Primeira publicação

Os dois serviços publicam a branch `main`. Antes de começar, leve `dev` para `main` por pull request.

### 1. Neon (banco)

1. No [painel do Neon](https://console.neon.tech), crie um projeto `meufoco` na região **AWS US East 1 (N. Virginia)**, com **Postgres 17**. A região não muda depois.
2. Clique em **Connect** e **desligue "Connection pooling"**. O endereço não pode ter `-pooler`.
3. Copie o endereço (`postgresql://...`). Ele contém a senha do banco: cole só no painel do Render.

### 2. Render (API)

1. No [painel do Render](https://dashboard.render.com), abra **[New > Blueprint](https://dashboard.render.com/select-repo?type=blueprint)** e conecte o repositório. Não use **New Web Service**: ele ignora o `render.yaml`.
2. Escolha a branch `main`.
3. Preencha os valores pedidos. Se o painel não pedir algum, preencha em **meufoco-api > Environment** e publique de novo:
   - `DATABASE_URL` e `DIRECT_URL`: o endereço do Neon, igual nas duas.
   - `CORS_ORIGIN`: o endereço esperado na Vercel, por exemplo `https://meufoco-app.vercel.app`. É corrigido no passo 4.
   - `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` (8 a 128 caracteres): o primeiro administrador.
4. Clique em **Deploy Blueprint**. O build cria as tabelas e o administrador.
5. Abra `https://<endereço-da-api>/api/health`. O esperado é `"database":"connected"`.

### 3. Vercel (frontend)

1. Em **Add New > Project**, importe o repositório e use `meufoco-app` como nome do projeto (o endereço nasce dele).
2. Em **Root Directory**, escolha `apps/mobile`. As outras opções vêm do `vercel.json`.
3. Crie a variável `EXPO_PUBLIC_API_URL` com `https://<endereço-da-api>/api`, incluindo o `/api`, e marque o tipo **Config** (a Vercel recusa **Secret** em `EXPO_PUBLIC_*`).
4. Publique e confira se a branch de produção é a `main`.

### 4. Ligar os dois

1. No Render, em **meufoco-api > Environment**, ajuste `CORS_ORIGIN` para o endereço real da Vercel. Para mais de um, separe por vírgula.
2. Salve e espere a API reiniciar.
3. Entre no site com o administrador e crie os usuários.
4. Remova `ADMIN_PASSWORD` do Render: depois que existe um administrador, o seed não usa mais essas variáveis.

### 5. Conferir o limite de login

O limite usa o IP que a Cloudflare, na frente do Render, envia em `CF-Connecting-IP` (`CLIENT_IP_HEADER`). Contar proxies (`trust proxy`, a recomendação do Render) não funcionou em produção. Depois de mudar algo nessa parte, confira:

1. No computador, erre a senha de um e-mail inexistente 5 vezes. A quinta deve responder "Muitas tentativas de login".
2. No celular, pela rede móvel (sem Wi-Fi), tente o mesmo e-mail. Deve aparecer "E-mail ou senha inválidos".

Se o computador não for bloqueado ou se o celular já começar bloqueado, o IP lido está errado.

## Instalar no tablet, no celular ou no computador

- **Android (Chrome):** abra o site, toque no menu **⋮** e em **Instalar app** (ou **Adicionar à tela inicial > Instalar**).
- **iPad e iPhone (Safari):** botão de compartilhar > **Adicionar à Tela de Início**.
- **Computador (Chrome ou Edge):** ícone de instalar na barra de endereço.

O app instalado usa sempre a versão publicada e precisa de internet.

## Próximas publicações

- Cada merge na `main` publica de novo. O Render só refaz a API quando `apps/api`, os `package*.json` da raiz ou o `render.yaml` mudam.
- As migrations rodam no build, **antes** de a versão nova entrar no ar. Por alguns instantes, a versão antiga usa o banco já alterado: evite remover ou renomear colunas na mesma publicação que deixa de usá-las.
- `EXPO_PUBLIC_API_URL` é embutida no build. Se mudar, publique de novo na Vercel.
- As prévias de pull request da Vercel têm outro endereço e, por isso, não conseguem entrar na API de produção (CORS).

## Trocar o banco

O Render só lê valores `sync: false` ao criar o serviço. Depois, `DATABASE_URL` e `DIRECT_URL` mudam em **meufoco-api > Environment**. Use **Save, rebuild, and deploy**: é o build que cria as tabelas e o administrador no banco novo (`ADMIN_PASSWORD` precisa estar preenchida).

## Backup

No plano gratuito, o Neon volta o banco até 6 horas atrás e guarda 1 snapshot manual. Faça também uma cópia no computador, por exemplo toda semana, com o Docker aberto:

1. Uma vez só: crie o arquivo `.env.backup` na raiz com `BACKUP_DATABASE_URL="<endereço do Neon>"`. Ele fica fora do Git.
2. Rode `npm run db:backup`. A cópia vai para `backups/`, também fora do Git. Ela contém dados pessoais: não compartilhe.

Para restaurar em um banco **vazio**, com o endereço dele em `DESTINO`:

```bash
docker run --rm -i postgres:17-alpine pg_restore --no-owner --no-acl --exit-on-error -d "$DESTINO" < backups/<arquivo>.dump
```
