# TeacherDesk 2.0: paridade funcional

A branch de homologação deriva de `restauracao-1.0`. Não é uma reimplementação do piloto estático. Nenhuma atualização visual deve substituir um fluxo funcional por dados de demonstração.

| Área | Fluxos existentes a preservar |
|---|---|
| Conta e acesso | Login, cadastro, recuperação, redefinição, sair, perfil e avatar |
| Organização | Disciplinas no perfil, calendário, diário e registros de aula |
| Materiais | Modelos e downloads autorizados, bibliografia e acesso público existente |
| Atividades | Criar, editar e aplicar quizzes, sessões e resultados, responder por link ou QR com temporizador, enquetes e votação, sorteador |
| Acompanhamento e apoio | Relatórios, tutoriais e recursos já presentes |
| Adições da 2.0 | Diagnóstico reservado ao professor e telão da turma sem identificação individual |

Antes de homologar, confira se nenhuma rota ou API presente na 1.0 foi removida. Execute o build e verifique acesso anônimo, navegação autenticada pelos módulos e telas do aluno. Para testes de escrita ponta a ponta, use um ambiente isolado ou registros fictícios explicitamente identificados; a homologação atual compartilha o mesmo banco da 1.0. Uma tela renderizada não comprova o funcionamento de todas as operações de registro e edição.

## Revisão do visual interno

O estilo Caderno é a base das superfícies, campos, botões, foco, tabelas e diálogos. O menu e as permissões da Mesa de trabalho permanecem. Não houve migração, troca de credenciais ou alteração nos contratos das APIs.

| Parte | Caminho e relações |
|---|---|
| Acesso | Início → login/cadastro/recuperação → Mesa de trabalho. A recuperação ainda depende das configurações de e-mail do Supabase. |
| Planejamento | Disciplinas no Perfil alimentam Diário, Bibliografia, Quizzes e Relatórios; Diário → registro da aula; Calendário → eventos e gráfico. |
| Recursos | Modelos → download autenticado; Tutoriais → editor; Bibliografia pública → consulta sem login; Sorteador → lista, intervalo ou arquivo. |
| Atividades | Enquetes → link público de votação; Quizzes → criar/editar → Aplicar em aula → turma → QR/link, diagnóstico e resultados. |
| Aluno e professor | QR/link → entrada do aluno → perguntas → resultado; diagnóstico → telão agregado separado dos dados individuais. |
| Navegação | Página não encontrada com retorno visível. Link de quiz inválido ou indisponível não fica em carregamento infinito. |

Pendências de UX: endereço próprio para reabrir a turma depois de voltar do diagnóstico, estados de erro e confirmação nos CRUDs legados e revisão individual dos controles que ainda usam estilos específicos. No calendário, a ação legada de concluir também remove o evento; transformar isso em histórico exige decisão de comportamento e dados. O telão continua sem ranking público.
