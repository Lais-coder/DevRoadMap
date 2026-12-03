# DevRoadmap

Aplicativo mobile para organizar estudos, acompanhar o progresso e planejar a evolução profissional na área de tecnologia.

## Estado do projeto

O projeto está no início da fundação. A primeira entrega será um app mobile com Expo, React Native e TypeScript. O backend e a integração real de IA serão desenvolvidos em uma etapa posterior.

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

## Organização

```text
apps/
  mobile/       Aplicativo Expo, React Native e TypeScript
  api/          Backend previsto para uma etapa futura; ainda não criado
docs/
  architecture.md
```

O repositório usa npm workspaces. O app mobile é a única workspace ativa neste momento; `apps/api` só será criado quando o backend entrar no escopo de implementação.

## Fluxo GitHub

- `main` é a linha estável.
- `dev` é a linha de integração e parte de `main`.
- Branches de trabalho partem de `dev`, são publicadas no GitHub e integradas por pull request para `dev`.
- Use nomes descritivos com prefixos como `feat/`, `fix/`, `chore/` e `docs/`.

## Arquitetura e segurança

Consulte [docs/architecture.md](docs/architecture.md) para os limites entre mobile, backend futuro, persistência e assistente, além das decisões de segurança.
