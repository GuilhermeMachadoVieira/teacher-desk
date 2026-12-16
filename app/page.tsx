import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, ChartNoAxesCombined, ClipboardList, NotebookPen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const momentos = [
  { titulo: "Antes da aula", texto: "Planeje a semana e organize materiais por disciplina.", icon: CalendarDays },
  { titulo: "Durante a aula", texto: "Abra uma atividade e convide a turma por link ou QR Code.", icon: ClipboardList },
  { titulo: "Depois da aula", texto: "Veja a participação e descubra quais perguntas vale retomar.", icon: ChartNoAxesCombined },
];

export default function MainPage() {
  return (
    <div className="min-h-svh bg-background">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 border-b px-5 py-3 sm:px-8">
        <span className="flex items-center gap-2 text-xl font-bold tracking-tight"><NotebookPen className="size-5 text-primary" aria-hidden />TeacherDesk</span>
        <Link href="/sign-in" className={buttonVariants({ variant: "ghost" })}>Entrar</Link>
      </header>
      <main className="mx-auto grid max-w-6xl items-start gap-9 px-5 py-10 sm:px-8 md:grid-cols-[1.1fr_1fr] md:py-20">
        <section className="border-s-[3px] border-primary ps-4 sm:ps-6">
          <p className="text-sm font-bold text-primary">Seu espaço de trabalho para a sala de aula</p>
          <h1 className="mt-3 max-w-xl text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">Planeje a aula. Envolva a turma.</h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">Reúna seu diário, materiais e atividades e use as respostas da turma para decidir o que retomar na próxima aula.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/sign-in" className={buttonVariants({ size: "lg" })}>Sou professor <ArrowRight aria-hidden /></Link>
            <Link href="/bibliografia_publica" className={buttonVariants({ size: "lg", variant: "outline" })}><BookOpen aria-hidden /> Bibliografia</Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Se você recebeu um link ou QR Code de atividade, use-o para entrar na sua turma.</p>
        </section>
        <section aria-label="Como funciona" className="td-panel divide-y p-4 sm:px-6">
          {momentos.map(({titulo, texto, icon: Icon}) => (
            <div key={titulo} className="flex gap-3 py-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div><h2 className="text-lg font-semibold">{titulo}</h2><p className="text-muted-foreground">{texto}</p></div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
