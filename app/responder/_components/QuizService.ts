import { createClient } from "@supabase/supabase-js";
import type { Participante, Quiz, QuizSession } from "./types";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data as T;
}

export const QuizService = {
  fetchQuiz(id: string) {
    return rpc<Quiz | null>("td_quiz", { p_quiz: id });
  },
  fetchQuizSession(id: string, quizId: string) {
    return rpc<QuizSession | null>("td_sessao", { p_sessao: id, p_quiz: quizId });
  },
  criarParticipante(aluno: Participante, quizId: string, sessao?: string) {
    return rpc<string>("td_iniciar", { p_quiz: quizId, p_sessao: sessao ?? null, p_nome: aluno.nome, p_ra: aluno.ra });
  },
  salvarResposta(chave: string, pergunta: string, opcao: string) {
    return rpc<{ correta: boolean; corretas: string[] | null }>("td_responder", { p_chave: chave, p_pergunta: pergunta, p_opcao: opcao });
  },
  enviarRespostas(chave: string) {
    return rpc<{ acertos: number; score: number }>("td_finalizar", { p_chave: chave });
  }
};
