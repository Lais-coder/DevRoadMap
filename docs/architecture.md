# Arquitetura do DevRoadmap

## Direção do projeto

O DevRoadmap começa como um aplicativo mobile. A implementação será incremental, mantendo a interface, as regras de domínio, os serviços e a persistência em limites claros. Não será criado um backend vazio apenas para antecipar a arquitetura.

## Estrutura do repositório

```text
apps/
  mobile/       Aplicativo Expo, React Native e TypeScript
  api/          Backend próprio futuro, se regras de negócio exigirem
packages/
  contracts/    Futuras definições compartilhadas, somente se mobile e API precisarem delas
docs/
```

`apps/api` e `packages/contracts` são destinos planejados, não diretórios implementados nesta etapa. A workspace npm atual é somente `apps/mobile`.

## Limites de responsabilidade

### Mobile

- Apresentar Visão geral, Cronograma de estudos e Assistente, além dos módulos futuros.
- Usar Expo Router em `apps/mobile/src/app/`; manter componentes compartilhados, funcionalidades e tema fora das rotas.
- Centralizar os tokens visuais em `apps/mobile/src/theme/`.
- Usar NativeWind com Tailwind CSS para os estilos dos componentes React Native.
- Reutilizar uma única fonte de dados de tarefas em todas as telas.
- No MVP, permitir descrever atividades, associar um link de estudo e criar ocorrências independentes nos dias escolhidos da semana selecionada.
- Manter as telas desacopladas da persistência por meio de serviços e repositórios tipados.
- Conter componentes visuais, estado de interface e chamadas a serviços.
- O MVP atual persiste atividades localmente com AsyncStorage.
- A persistência remota planejada deverá acessar Supabase por uma camada de serviço, sem expor chaves privilegiadas no cliente.
- Não conter credenciais privadas nem ser a autoridade final para operações remotas.

### Persistência remota planejada

- Supabase foi escolhido como plataforma PostgreSQL gerenciada, com autenticação e armazenamento privado.
- `auth.users` será a fonte de identidade; não duplicar credenciais em `public.users`.
- Dados privados devem estar vinculados ao usuário autenticado e protegidos por políticas RLS.
- A chave `service_role` nunca pode ser incluída no aplicativo mobile.
- Criar migrações graduais conforme cada módulo entrar em desenvolvimento.
- Usar uma API própria somente quando regras de negócio ou integrações futuras justificarem sua manutenção.

Inventário de entidades solicitado para o banco, a ser implementado em etapas:

| Entidade | Responsabilidade |
| --- | --- |
| `auth.users` | Identidade e autenticação gerenciadas pelo Supabase (substitui `public.users`) |
| `user_settings` | Preferências individuais |
| `subjects` | Disciplinas |
| `topics` | Assuntos, conteúdos e hierarquia de tópicos |
| `courses` | Cursinhos cadastrados, sem dependência de fornecedor |
| `lessons` | Aulas dos cursinhos |
| `study_tasks` | Atividades do cronograma |
| `calendar_events` | Compromissos adicionais, sem duplicar tarefas ou revisões |
| `study_sessions` | Sessões e tempo de estudo realizado |
| `reviews` | Revisões programadas |
| `error_questions` | Questões do caderno de erros |
| `error_categories` | Catálogo de categorias de erros |
| `essays` | Redações |
| `goals` | Metas de estudos |
| `attachments` | Metadados e referências de arquivos no Storage privado |
| `notes` | Anotações associadas a entidades por relações explícitas |
| `notifications` | Notificações, quando as regras e canais forem definidos |
| `study_materials` | Materiais complementares |

### Backend próprio futuro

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
- Proteger operações remotas com autenticação e políticas RLS; validações de interface não substituem regras de acesso no banco.
- Não tratar mensagens ou saídas do modelo como comandos confiáveis.
- Revisar a necessidade de proteção e retenção dos dados antes de sincronizar informações pessoais.

## Fluxo de branches

- `main`: versão estável.
- `dev`: integração, criada a partir de `main`.
- Branches de tarefa: criadas a partir de `dev`, publicadas no GitHub e integradas por pull request para `dev`.
- Promover de `dev` para `main` somente após validação do incremento.

Prefixos sugeridos: `feat/`, `fix/`, `chore/` e `docs/`.
