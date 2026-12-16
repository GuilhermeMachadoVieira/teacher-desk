import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/utils/supabase/server";
import styles from "@/app/_components/teacher-desk.module.css";

type Diagnostico = {
  titulo: string;
  sessao: string | null;
  pessoas: { id: string; nome: string; respondidas: number }[];
  perguntas: { id: string; texto: string; respostas: number; corrigidas: number; acertos: number;
    frequentes: { texto: string; escolhas: number }[] }[];
};

export default async function DiagnosticoPage({ params }: { params: Promise<{ sessao: string }> }) {
  const { sessao } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  if (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(sessao)) notFound();

  const { data, error } = await supabase.rpc("td_diagnostico_sessao", { p_sessao: sessao });
  if (!error && !data) notFound();
  const diagnostico: Diagnostico | null = error ? null : data;
  const total = diagnostico?.perguntas.length ?? 0;
  return <main className={styles.paper}><div className={styles.desk}>
    <Link className="underline" href="/home/quizzes">← Quizzes</Link>
    <header className={styles.heading + " my-6"}><div><p>Área do professor</p><h1>Diagnóstico da sessão</h1></div></header>
    {diagnostico ? <>
      <h2 className="text-2xl font-semibold">{diagnostico.titulo}</h2>
      <p>{diagnostico.sessao || "Sessão sem nome"}</p>
      <Link className="mt-3 inline-flex min-h-11 items-center rounded-md bg-[#244db5] px-4 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={`/apresentar/${sessao}`} target="_blank" rel="noopener noreferrer">Abrir telão (nova aba)</Link>
      <div className={styles.sections}>
        <section><h2>Participantes ({diagnostico.pessoas.length})</h2>
          {!diagnostico.pessoas.length && <p className="py-3">Nenhuma entrada registrada nesta sessão.</p>}
          <ul>{diagnostico.pessoas.map(p => <li className="border-b py-3" key={p.id}>
            <strong>{p.nome}</strong><p>{p.respondidas === 0 ? "Entrou, sem respostas" : p.respondidas === total ? "Respondeu a todas" : "Respondeu parcialmente"} · {p.respondidas}/{total}</p>
          </li>)}</ul>
          <p className="text-sm mt-4">Progresso nas perguntas atuais do quiz. A sessão não registra a confirmação final do aluno.</p>
        </section>
        <section><h2>Por pergunta</h2>
          {!total && <p className="py-3">O quiz está sem perguntas.</p>}
          <ol>{diagnostico.perguntas.map(q => <li className="border-b py-3" key={q.id}>
            <strong>{q.texto}</strong>
            <p>{q.respostas ? `${q.acertos} ${q.acertos === 1 ? "acerto" : "acertos"} em ${q.corrigidas} ${q.corrigidas === 1 ? "resposta corrigida" : "respostas corrigidas"}` : "Sem respostas"}</p>
            {q.respostas > q.corrigidas && <p>{q.respostas - q.corrigidas} sem correção registrada</p>}
            {q.frequentes.length > 0 && <div className="mt-1 text-sm">Erros mais frequentes<ul>{q.frequentes.map((e,i) => <li key={i}>{e.texto} · {e.escolhas} {e.escolhas === 1 ? "escolha" : "escolhas"}</li>)}</ul></div>}
          </li>)}</ol>
        </section>
      </div>
    </> : <section role="alert"><h2>Diagnóstico indisponível</h2><p>Atualize a página para tentar novamente.</p></section>}
  </div></main>;
}
