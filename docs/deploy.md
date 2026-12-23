# Publicação

- **Banco e API:** Render, pelo [render.yaml](../render.yaml).
- **Frontend (web):** Vercel, pelo [apps/mobile/vercel.json](../apps/mobile/vercel.json).

Em produção: site em <https://meufoco-app.vercel.app> e API em <https://meufoco-api.onrender.com>.

Senhas e segredos são preenchidos só nos painéis. Nunca os coloque no repositório.

## Custos (preços vistos em 23/12/2026)

| Item | Plano no `render.yaml` | Preço por mês |
|---|---|---|
| Banco | `0.1c-256mb` (256 MB de RAM), 1 GB de disco | US$ 6 + US$ 0,30 |
| API | `free` | US$ 0 |
| Frontend | Vercel Hobby | US$ 0 |

- **Não use o banco gratuito com dados reais:** ele vence 30 dias depois de criado e, passados mais 14 dias, é apagado. Também não tem backup.
- A API gratuita dorme após 15 minutos sem uso, e o primeiro acesso seguinte leva cerca de 1 minuto. Para evitar isso, troque o `plan` da API por `0.5c-512mb` (US$ 7 por mês).
- Confira os valores na tela do Render antes de confirmar.

## Primeira publicação

Os dois serviços publicam a branch `main`. Antes de começar, leve `dev` para `main` por pull request.

### 1. Render (banco e API)

1. No [painel do Render](https://dashboard.render.com), abra **[New > Blueprint](https://dashboard.render.com/select-repo?type=blueprint)** e conecte o repositório. Não use **New Web Service**: ele cria só a API, sem o banco.
2. Escolha a branch `main`.
3. Preencha os valores pedidos. Se o painel não pedir algum, preencha em **meufoco-api > Environment** e publique de novo:
   - `CORS_ORIGIN`: o endereço esperado na Vercel, por exemplo `https://meufoco-app.vercel.app`. É corrigido no passo 3.
   - `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` (8 a 128 caracteres): o primeiro administrador.
4. Confira o preço e clique em **Deploy Blueprint**. O build cria as tabelas e o administrador.
5. Abra `https://<endereço-da-api>/api/health`. O esperado é `"database":"connected"`.

### 2. Vercel (frontend)

1. Em **Add New > Project**, importe o repositório e use `meufoco-app` como nome do projeto (o endereço nasce dele).
2. Em **Root Directory**, escolha `apps/mobile`. As outras opções vêm do `vercel.json`.
3. Crie a variável `EXPO_PUBLIC_API_URL` com `https://<endereço-da-api>/api`, incluindo o `/api`, e marque o tipo **Config** (a Vercel recusa **Secret** em `EXPO_PUBLIC_*`).
4. Publique e confira se a branch de produção é a `main`.

### 3. Ligar os dois

1. No Render, em **meufoco-api > Environment**, ajuste `CORS_ORIGIN` para o endereço real da Vercel. Para mais de um, separe por vírgula.
2. Salve e espere a API reiniciar.
3. Entre no site com o administrador e crie os usuários.
4. Remova `ADMIN_PASSWORD` do Render: depois que existe um administrador, o seed não usa mais essas variáveis.

### 4. Conferir o limite de login

O limite usa o IP que a Cloudflare, na frente do Render, envia em `CF-Connecting-IP` (`CLIENT_IP_HEADER`). Contar proxies (`trust proxy`, a recomendação do Render) não funcionou em produção. Depois de mudar algo nessa parte, confira:

1. No computador, erre a senha de um e-mail inexistente 5 vezes. A quinta deve responder "Muitas tentativas de login".
2. No celular, pela rede móvel (sem Wi-Fi), tente o mesmo e-mail. Deve aparecer "E-mail ou senha inválidos".

Se o computador não for bloqueado ou se o celular já começar bloqueado, o IP lido está errado.

## Próximas publicações

- Cada merge na `main` publica de novo. O Render só refaz a API quando `apps/api`, os `package*.json` da raiz ou o `render.yaml` mudam.
- As migrations rodam no build, **antes** de a versão nova entrar no ar. Por alguns instantes, a versão antiga usa o banco já alterado: evite remover ou renomear colunas na mesma publicação que deixa de usá-las.
- `EXPO_PUBLIC_API_URL` é embutida no build. Se mudar, publique de novo na Vercel.
- As prévias de pull request da Vercel têm outro endereço e, por isso, não conseguem entrar na API de produção (CORS).

## Backup

O banco pago permite voltar a um momento anterior: até 3 dias no plano Hobby do Render. Não há cópia fora do Render.
