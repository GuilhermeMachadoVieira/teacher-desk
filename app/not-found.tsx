import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-5 py-12">
      <div className="td-panel space-y-4 p-6">
        <p className="text-sm font-semibold text-primary">TeacherDesk</p>
        <h1 className="text-3xl font-bold tracking-tight">Página não encontrada</h1>
        <p className="text-muted-foreground">Confira o endereço. Se for uma atividade de aula, peça o link atualizado ao professor.</p>
        <Link href="/" className={buttonVariants()}>Voltar ao início</Link>
      </div>
    </main>
  );
}
