import {
  BookMarked, BookOpen, CalendarDays, FileText, GraduationCap,
  Library, ListChecks, MessageSquare, Shuffle, SquareLibrary,
} from "lucide-react";

export const teacherSections = [
  { title: "Organização", items: [
    { label: "Diário de aulas", href: "/home/plano-aulas", detail: "Planejamento e registros de aula", icon: BookOpen },
    { label: "Calendário", href: "/home/calendario", detail: "Eventos e compromissos", icon: CalendarDays },
    { label: "Disciplinas", href: "/header/perfil#disciplinas", detail: "Disciplinas do seu perfil", icon: GraduationCap },
  ] },
  { title: "Materiais", items: [
    { label: "Modelos", href: "/home/modelos", detail: "Arquivos para preparar as aulas", icon: FileText },
    { label: "Bibliografia", href: "/home/bibliografia", detail: "Livros, links e referências", icon: Library },
  ] },
  { title: "Atividades", items: [
    { label: "Quizzes", href: "/home/quizzes", detail: "Perguntas, sessões e resultados", icon: ListChecks },
    { label: "Enquetes", href: "/home/enquete", detail: "Votações em sala", icon: MessageSquare },
    { label: "Sorteador", href: "/home/sorteador", detail: "Sorteios para a turma", icon: Shuffle },
  ] },
  { title: "Acompanhamento e apoio", items: [
    { label: "Relatórios", href: "/home/relatorios", detail: "Consultar o desempenho por disciplina", icon: SquareLibrary },
    { label: "Tutoriais", href: "/home/tutoriais", detail: "Guias de uso do TeacherDesk", icon: BookMarked },
  ] },
];
