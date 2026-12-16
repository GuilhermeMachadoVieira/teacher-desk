import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/utils/supabase/server";
import { RefreshProjection } from "./refresh-projection";
import styles from "./projection.module.css";

export const metadata: Metadata = {
  title: "Telão da turma | TeacherDesk",
  robots: { index: false, follow: false },
};

type Diagnostico = {
  titulo: string;
  pessoas: { respondidas: number }[];
  perguntas: unknown[];
};

export default async function TelaoPage({ params }: { params: Promise<{ sessao: string }> }) {
  const { sessao } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  if (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(sessao)) notFound();

  const { data, error } = await supabase.rpc("td_diagnostico_sessao", { p_sessao: sessao });
  if (!error && !data) notFound();

  const result = (error ? null : data) as Diagnostico | null;
  const total = result?.pessoas.length ?? 0;
  const questions = result?.perguntas.length ?? 0;
  const answeredAll = result?.pessoas.filter(p => questions > 0 && p.respondidas === questions).length ?? 0;

  return (
    <main className={styles.screen}>
      <header className={styles.bar}>
        <span className={styles.brand}>TeacherDesk</span>
        <span>Telão da turma</span>
      </header>
      <section className={styles.stage} aria-live="polite">
        {result ? <>
          <p className={styles.kicker}>Progresso da atividade</p>
          <h1>{result.titulo}</h1>
          {!questions ? <p>O quiz ainda não tem perguntas.</p> : !total ? <p>Aguardando participantes.</p> : <>
            <p className={styles.count}><strong>{answeredAll} de {total}</strong> {total === 1 ? "participante" : "participantes"}</p>
            <progress className={styles.progress} value={answeredAll} max={total} aria-label="Participantes que responderam a todas as perguntas" />
            <p>Responderam a todas as perguntas.</p>
          </>}
        </> : <><h1>Progresso indisponível</h1><p>Tente atualizar a tela em alguns instantes.</p></>}
      </section>
      <footer className={styles.bar}>
        <Link href={`/home/quizzes/diagnostico/${sessao}`}>Voltar ao diagnóstico</Link>
        <RefreshProjection />
      </footer>
    </main>
  );
}
