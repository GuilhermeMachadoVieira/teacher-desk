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
