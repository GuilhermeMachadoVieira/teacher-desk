# TeacherDesk

Aplicação web de apoio ao trabalho docente desenvolvida como Trabalho de Graduação (TG) na FATEC Sorocaba (equipe SearchBytes, 2025).

O TeacherDesk reúne em um único ambiente ferramentas para o dia a dia do professor: criação e aplicação de quizzes, enquetes rápidas, calendário de eventos, planos de aula, bibliografia, modelos de documentos, relatórios, sorteador e tutoriais de apoio. O acesso do professor é autenticado via Supabase Auth; alunos e visitantes podem responder quizzes, votar em enquetes por link e consultar a bibliografia pública.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Requisitos](#requisitos)
- [Configuração do ambiente](#configuração-do-ambiente)
- [Banco de dados e segurança](#banco-de-dados-e-segurança)
- [Scripts disponíveis](#scripts-disponíveis)
- [Rotas da aplicação](#rotas-da-aplicação)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Solução de problemas](#solução-de-problemas)

## Funcionalidades

### Quizzes
- Criação e edição de quizzes com perguntas de múltipla escolha e marcação da alternativa correta.
- Organização por disciplina e criação de sessões de aplicação.
- Página pública de resposta para alunos (`/responder`), com identificação por nome e RA e registro de respostas e tempo.
- Acompanhamento de resultados por quiz e por sessão, com ranking de participantes, taxa de acerto e desempenho por pergunta.
- Salvamento e atualização de quizzes executados de forma transacional em RPCs no Supabase.

### Enquetes
- Criação de enquetes com múltiplas opções.
- Compartilhamento por link público (`/votar?id=...`).
- Votação controlada pelo servidor: um cookie `httpOnly` identifica o votante e impede votos duplicados na mesma enquete.
- Resultados atualizados em tempo real.

### Calendário
- Cadastro, edição, conclusão e exclusão de eventos e compromissos.
- Visualização mensal com destaque por prioridade (alta, média, baixa).
- Suporte a eventos com datas passadas para registro de atividades já ocorridas.

### Planos de aula
- Criação de planos de aula por disciplina, com registro das aulas realizadas e visualização individual de cada plano.

### Bibliografia
- Cadastro de livros e materiais de estudo vinculados a disciplinas.
- Página pública de consulta (`/bibliografia_publica`) com pesquisa por título, autor e disciplina.

### Modelos
- Upload de arquivos (`.pdf`, `.doc`, `.docx`, `.ppt`, `.pptx`, `.xls`, `.xlsx`) de até 10 MB para o bucket privado `arquivos-modelos`.
- Download por URL assinada temporária, restrita ao proprietário do arquivo.
- Exclusão lógica de modelos, preservando o histórico.

### Relatórios
- Indicadores consolidados de quizzes, respostas, acertos, eventos, disciplinas e planos de aula do professor autenticado.
- Gráficos de desempenho e distribuição.

### Sorteador
- Sorteio de grupos, alunos ou números, com opção de remover itens já sorteados.

### Tutoriais
- Tutoriais criados e mantidos por professores autenticados, com editor de texto rico (Tiptap).
- Conteúdo HTML sanitizado no servidor antes de ser salvo e novamente no cliente antes da exibição.
- Tutoriais marcados como fixos não podem ser editados nem excluídos por usuários comuns.

### Perfil e tema
- Perfil com escolha de avatar entre as opções disponíveis em `public/assets/Avatar`.
- Tema claro/escuro/sistema gerenciado por `next-themes` com a classe `dark` do Tailwind CSS.

## Tecnologias

- **Linguagem:** TypeScript
- **Framework:** Next.js 15 (App Router, Server Components, Server Actions e Route Handlers) com React 18
- **Estilização:** Tailwind CSS, shadcn/ui e Radix UI
- **Banco de dados, autenticação e armazenamento:** Supabase (PostgreSQL, Row Level Security, RPCs, Auth, Storage) via `@supabase/ssr` e `@supabase/supabase-js`
- **Editor de texto:** Tiptap
- **Sanitização de HTML:** `sanitize-html` (servidor) e `dompurify` (cliente)
- **Gráficos e visualizações:** Recharts, Chart.js e `react-chartjs-2`
- **Outras bibliotecas:** Framer Motion, Lucide React, React Icons, QR Code, date-fns

## Requisitos

- Node.js 20 LTS ou superior
- npm
- Projeto Supabase (local ou hospedado) com Auth e Storage habilitados
- Opcional: Supabase CLI para aplicar as migrations

## Configuração do ambiente

### 1. Instalar dependências

```bash
git clone <url-do-repositorio>
cd teacherdesk-1.0
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha com as credenciais do seu projeto Supabase (disponíveis no painel do Supabase em **Project Settings → API**):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

Opcionalmente, defina `NEXT_PUBLIC_SITE_URL` (ex.: `http://localhost:3000`) para fixar a origem usada nos links de confirmação de e-mail. Sem essa variável, a aplicação utiliza o `Origin` da requisição.

> O arquivo `.env.local` não é versionado. Nunca utilize a `service_role key` em variáveis `NEXT_PUBLIC_*`.

### 3. Aplicar as migrations

As migrations ficam em `supabase/migrations/` e devem ser aplicadas em ordem cronológica:

1. `20261211000100_estrutura.sql` — schema base, índices, funções, triggers, policies e grants iniciais.
2. `20261211000200_acesso_professor.sql` — acesso autenticado às tabelas do professor, policies de posse (`owner_access`) e de vínculo com disciplinas (`parent_access`).
3. `20261211000300_aluno.sql` — fluxo de resposta de quizzes por aluno por meio das RPCs `td_quiz`, `td_sessao`, `td_iniciar`, `td_responder` e `td_finalizar`.
4. `20261211000400_modelos.sql` — criação do bucket privado `arquivos-modelos` e policies de Storage por proprietário.
5. `20261211000500_consultas_publicas.sql` — consulta pública de enquetes e bibliografia (`td_enquete`, `td_votar`, `td_bibliografia`).
6. `20261211000600_tutoriais_escrita.sql` — permissões de escrita em tutoriais para usuários autenticados, mantendo tutoriais fixos como somente leitura.
7. `20261211000700_enquetes_voto_unico.sql` — coluna `voter_id` e índice único em `respostas_enquete`, com novas versões de `td_enquete` e `td_votar` para impedir votos duplicados por votante.
8. `20261211000800_quiz_transacional.sql` — RPCs transacionais `td_salvar_quiz` e `td_atualizar_quiz` (`SECURITY INVOKER`, respeitando RLS e a posse do quiz).
9. `20261211000900_evento_datas_passadas.sql` — remove a restrição que impedia o cadastro de eventos com datas passadas.

Com o Supabase CLI, após vincular o projeto (`supabase link --project-ref <ref>`):

```bash
supabase db push
```

Alternativamente, execute os arquivos SQL em ordem pelo **SQL Editor** do painel do Supabase.

### 4. Configurar o Supabase Auth

No painel do Supabase, em **Authentication → URL Configuration**, configure a **Site URL** (ex.: `http://localhost:3000`) e adicione as URLs de redirecionamento utilizadas pelo projeto:

- `http://localhost:3000/auth/callback` — troca do código de autenticação por sessão após cadastro/confirmação de e-mail.
- `http://localhost:3000/protected/reset-password` — redefinição de senha.

Se necessário, ajuste os templates de e-mail do Supabase para redirecionar ao callback da aplicação.

### 5. Executar a aplicação

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). Crie uma conta em `/sign-up` para acessar a área do professor em `/home`.

## Banco de dados e segurança

- **Row Level Security (RLS):** as tabelas do professor possuem policies de posse baseadas em `auth.uid()`. Tabelas filhas (perguntas, opções, participantes, respostas, sessões, registros de aula, opções e respostas de enquete) têm policies adicionais que verificam a existência do registro pai acessível.
- **Server Actions e Route Handlers:** operações sensíveis (CRUD de tutoriais e modelos, quizzes, relatórios, resultados, download de modelos) verificam explicitamente o usuário autenticado e a posse do recurso no servidor.
- **RPCs:** operações públicas de aluno e votante usam funções `SECURITY DEFINER` com `search_path = ''` e validação de regras no banco; operações de escrita do professor usam funções `SECURITY INVOKER` para preservar a RLS.
- **XSS em tutoriais:** o HTML da descrição é sanitizado com `sanitize-html` antes de ser gravado e com `DOMPurify` antes de ser renderizado.
- **Voto único em enquetes:** o servidor gera um UUID armazenado em cookie `httpOnly` (`td_voter_id`) e a tabela `respostas_enquete` possui índice único `(enquete_id, voter_id)`.
- **Storage:** o bucket `arquivos-modelos` é privado; uploads seguem o padrão `{user_id}/{uuid}-{nome}` e downloads ocorrem por URL assinada gerada somente para o proprietário.
- **Middleware:** protege as rotas `/home/*`, `/header/*` e `/protected/*` (exceto `/protected/reset-password`) e redireciona usuários já autenticados que acessam `/sign-in` ou `/sign-up` para `/home`.

## Scripts disponíveis

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento em `http://localhost:3000`. |
| `npm run build` | Gera a build de produção otimizada. |
| `npm run start` | Inicia o servidor de produção após `npm run build`. |
| `npm run lint` | Executa o ESLint (`next lint`). |
| `npx tsc --noEmit` | Verifica os tipos TypeScript sem gerar arquivos. |

> O projeto não possui suíte de testes automatizados no momento.

## Rotas da aplicação

### Públicas

| Rota | Descrição |
| --- | --- |
| `/` | Página inicial com entrada para a área do professor e para a consulta pública. |
| `/bibliografia_publica` | Consulta pública de bibliografia por disciplina. |
| `/votar?id=<enquete>` | Votação em enquete compartilhada por link. |
| `/responder` | Resposta de quiz por alunos. |
| `/sign-in`, `/sign-up`, `/forgot-password` | Autenticação, cadastro e recuperação de senha. |
| `/auth/callback` | Callback de autenticação do Supabase. |

### Protegidas (requerem sessão)

| Rota | Descrição |
| --- | --- |
| `/home` | Painel inicial do professor. |
| `/home/quizzes` | Criação, edição, sessões e resultados de quizzes. |
| `/home/enquete` | Criação e acompanhamento de enquetes. |
| `/home/calendario` | Calendário de eventos. |
| `/home/plano-aulas` e `/home/plano-aulas/[id]` | Planos de aula e registros de aula. |
| `/home/bibliografia` | Cadastro de bibliografia. |
| `/home/modelos` | Upload, listagem e exclusão de modelos. |
| `/home/relatorios` | Relatórios e indicadores. |
| `/home/sorteador` | Sorteador de grupos, alunos ou números. |
| `/home/tutoriais` | Tutoriais de apoio ao uso do sistema. |
| `/header/perfil` | Perfil, avatar e disciplinas do professor. |
| `/protected/reset-password` | Redefinição de senha. |

### API

| Rota | Descrição |
| --- | --- |
| `GET /api/disciplinas` | Lista disciplinas do usuário autenticado. |
| `GET /api/modelos/[id]` | Gera URL assinada temporária para download de um modelo do usuário. |
| `GET /api/quizzes` | Lista os quizzes do usuário autenticado, com filtro opcional por `disciplinaId`. |
| `DELETE /api/quizzes?id=<quiz>` | Exclui um quiz do usuário autenticado. |
| `GET /api/quizzes/sessoes?quizId=...` | Lista sessões de um quiz do usuário. |
| `GET /api/quizzes/resultados?quizId=...&sessionId=...` | Resultados consolidados de um quiz/sessão do usuário. |

## Estrutura do projeto

```text
.
├── app/
│   ├── (auth-pages)/          # Login, cadastro e recuperação de senha
│   ├── _components/           # Componentes internos (header, calendário, tema, etc.)
│   ├── actions.ts             # Server Actions de autenticação e tutoriais
│   ├── api/                   # Route Handlers (disciplinas, modelos, quizzes)
│   ├── auth/callback/         # Callback do Supabase Auth
│   ├── bibliografia_publica/  # Consulta pública de bibliografia
│   ├── header/perfil/         # Perfil e avatar
│   ├── home/                  # Área autenticada do professor e módulos
│   ├── protected/             # Redefinição de senha
│   ├── responder/             # Resposta de quizzes por alunos
│   ├── votar/                 # Votação pública em enquetes
│   ├── layout.tsx             # Layout raiz, idioma pt-BR e tema
│   └── globals.css            # Variáveis de tema claro/escuro e estilos globais
├── components/                # Componentes reutilizáveis (shadcn/ui e formulários)
├── constants/                 # Constantes compartilhadas
├── lib/utils/supabase/        # Clients Supabase (browser, server e middleware)
├── public/                    # Imagens, avatares e arquivos estáticos
├── supabase/migrations/       # Migrations SQL (schema, RLS, RPCs e Storage)
├── .env.example               # Modelo das variáveis de ambiente
├── middleware.ts              # Controle de sessão nas rotas protegidas
└── package.json
```

## Solução de problemas

- **Erro de variável de ambiente ausente:** confirme que `.env.local` existe na raiz com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` e reinicie o servidor de desenvolvimento.
- **Login redireciona de volta para `/sign-in`:** verifique se a Site URL e as Redirect URLs do Supabase Auth incluem a origem usada (ex.: `http://localhost:3000`).
- **Cadastro falha com “e-mail não autorizado” ou “limite de envio de e-mails atingido”:** o serviço de e-mail embutido do Supabase envia apenas para membros da equipe do projeto e tem limite de 2 mensagens por hora. Para desenvolvimento, desative temporariamente **Confirm email** em **Authentication → Sign In / Providers → Email** ou configure um SMTP próprio em **Authentication → SMTP Settings**. Em produção, utilize um SMTP próprio.
- **Cadastro falha com “URL de retorno não autorizada”:** adicione `http://localhost:3000/auth/callback` (e a URL de produção equivalente) em **Authentication → URL Configuration → Redirect URLs**.
- **Upload de modelo falha com erro de permissão:** confirme se a migration `20261211000400_modelos.sql` foi aplicada e se o bucket `arquivos-modelos` existe como bucket privado.
- **Voto em enquete bloqueado:** cada navegador recebe um identificador de votante via cookie `httpOnly`; para testar novamente, limpe os cookies do site. Cada enquete aceita apenas um voto por votante.
- **Tema não alterna:** o tema é controlado por `next-themes` no layout raiz; certifique-se de que o componente `ThemeToggle` está dentro do `ThemeProvider` (já aplicado em `app/layout.tsx`).
- **Erro ao aplicar migrations:** aplique os arquivos na ordem dos nomes; caso alguma migration já tenha sido aplicada, utilize o histórico de migrations do Supabase CLI em vez de executar o SQL novamente.
