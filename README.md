# TeacherDesk - Sistema de Apoio ao Ensino

## Visão Geral

Este repositório contém o código-fonte do projeto de Trabalho de Graduação (TG) intitulado **TeacherDesk**. O objetivo é oferecer uma aplicação web de apoio a professores, com ferramentas simples para gestão de atividades pedagógicas: quizzes, enquetes, calendário, planos de aula, modelos, bibliografia, relatórios, sorteador e tutoriais.

## Funcionalidades Principais

- **Bibliografia**: cadastro e consulta pública de links de livros e materiais de estudo.
- **Calendário**: gerenciamento de compromissos, atividades e eventos.
- **Diário de Plano de Aulas**: criação de planos de aula e registros de aula.
- **Enquetes**: votações rápidas e interativas com resultados em tempo real.
- **Modelos**: upload e download de modelos de documentos, planilhas e apresentações.
- **Quizzes**: criação de quizzes interativos, sessões de aplicação e acompanhamento de resultados.
- **Relatórios**: indicadores de desempenho e participação.
- **Sorteador**: sorteio de grupos, alunos ou números.
- **Tutoriais**: materiais de apoio para uso do sistema.

## Tecnologias Utilizadas

- **Linguagem**: TypeScript
- **Frontend/Backend**: Next.js 15 (App Router), React 18
- **Estilização**: Tailwind CSS, shadcn/ui, Radix UI
- **Banco de Dados e Autenticação**: Supabase (PostgreSQL, Auth, Storage, RPCs)
- **Outras bibliotecas**: Tiptap, Recharts, Chart.js, Framer Motion, Lucide React, React Icons, QR Code

## Configuração do Ambiente

### Pré-requisitos

- Node.js LTS
- npm
- Projeto Supabase configurado

### Instalação

```bash
npm install
```

### Variáveis de Ambiente

Crie o arquivo `.env.local` na raiz do projeto com:

```env
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
```

### Banco de Dados

As migrations estão em `supabase/migrations/` e devem ser aplicadas no projeto Supabase:

```bash
supabase db push
```

### Executar o Projeto

```bash
npm run dev
```

Acesse `http://localhost:3000`.

### Scripts Disponíveis

```bash
npm run dev    # servidor de desenvolvimento
npm run build  # build de produção
npm run start  # servidor de produção
npm run lint   # análise estática
```

## Estrutura do Projeto

- `app/` — rotas, layouts, componentes de página e server actions
- `components/` — componentes reutilizáveis de interface
- `lib/` — utilitários, incluindo clients do Supabase
- `supabase/migrations/` — schema, RLS, funções e policies do banco
- `public/` — imagens e arquivos estáticos
- `middleware.ts` — proteção de rotas autenticadas
