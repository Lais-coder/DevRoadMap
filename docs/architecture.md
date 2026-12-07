# Arquitetura do DevRoadmap

## Direção do projeto

O DevRoadmap começa como um aplicativo mobile. A implementação será incremental, mantendo a interface, as regras de domínio, os serviços e a persistência em limites claros. Não será criado um backend vazio apenas para antecipar a arquitetura.

## Estrutura do repositório

```text
apps/
  mobile/       Aplicativo Expo, React Native e TypeScript
  api/          Futuro backend; criar quando houver uma funcionalidade de servidor
packages/
  contracts/    Futuras definições compartilhadas, somente se mobile e API precisarem delas
docs/
```

`apps/api` e `packages/contracts` são destinos planejados, não diretórios implementados nesta etapa. A workspace npm atual é somente `apps/mobile`.

## Limites de responsabilidade

### Mobile

- Apresentar Dashboard, Minha Semana, Checklist e Assistente.
- Usar Expo Router em `apps/mobile/src/app/`; manter componentes compartilhados, funcionalidades e tema fora das rotas.
- Centralizar os tokens visuais em `apps/mobile/src/theme/`.
- Usar NativeWind com Tailwind CSS para os estilos dos componentes React Native.
- Reutilizar uma única fonte de dados de tarefas em todas as telas.
- Persistir atividades localmente atrás de um serviço tipado, sem acoplar as telas ao mecanismo de armazenamento.
- Conter componentes visuais, estado de interface e chamadas a serviços.
- Usar armazenamento local no MVP inicial, atrás de uma camada de serviço para permitir uma futura troca por API.
- Não conter credenciais privadas nem ser a autoridade final para operações remotas.

O primeiro incremento visual do Dashboard apresenta estados vazios e métricas sem dados de exemplo. O modelo de tarefas e a persistência serão implementados em uma etapa própria antes de conectar os indicadores a dados reais.

### Backend futuro

- Ser criado quando entrar em escopo a sincronização remota ou a integração real de IA.
- Validar entradas e aplicar regras de negócio antes de criar, editar ou excluir tarefas.
- Ser a única camada autorizada a usar chaves privadas de provedores de IA.
- Retornar resultados estruturados ao mobile; o modelo de IA não terá acesso direto ao banco de dados.

### Assistente

- No MVP inicial, a interface e eventuais respostas locais serão independentes do provedor de IA.
- Operações de escrita deverão apresentar uma prévia e exigir confirmação.
- Na integração futura, a IA interpretará solicitações; o backend validará e executará as operações.

## Decisões de segurança

- Nunca incluir chaves de IA, senhas ou tokens privados no aplicativo.
- Variáveis `EXPO_PUBLIC_*` são incorporadas ao cliente e não são adequadas para segredos.
- Validar no servidor qualquer operação remota, mesmo que o mobile também valide para melhorar a experiência.
- Não tratar mensagens ou saídas do modelo como comandos confiáveis.
- Revisar a necessidade de proteção e retenção dos dados antes de sincronizar informações pessoais.

## Fluxo de branches

- `main`: versão estável.
- `dev`: integração, criada a partir de `main`.
- Branches de tarefa: criadas a partir de `dev`, publicadas no GitHub e integradas por pull request para `dev`.
- Promover de `dev` para `main` somente após validação do incremento.

Prefixos sugeridos: `feat/`, `fix/`, `chore/` e `docs/`.
