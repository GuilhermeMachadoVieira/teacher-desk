"use server";

import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { createClient } from "@/lib/utils/supabase/server";

const VOTER_COOKIE = "td_voter_id";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Obtém o identificador do votante a partir de um cookie httpOnly.
// Quando `criarSeAusente` é true, gera e grava um novo identificador.
const obterVoterId = async (criarSeAusente = false): Promise<string | null> => {
  const cookieStore = await cookies();
  const existente = cookieStore.get(VOTER_COOKIE)?.value;

  if (existente && UUID_REGEX.test(existente)) {
    return existente;
  }

  if (!criarSeAusente) return null;

  const novoId = randomUUID();
  cookieStore.set(VOTER_COOKIE, novoId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return novoId;
};


export const criarEnquete = async (formData: FormData) => {
  const pergunta = formData.get("pergunta")?.toString();
  const opcoesJson = formData.get("opcoes")?.toString();

  if (!pergunta) return { error: "Pergunta da enquete é obrigatória" };
  if (!opcoesJson) return { error: "Opções da enquete são obrigatórias" };

  let opcoes;
  try {
    opcoes = JSON.parse(opcoesJson);
    if (!Array.isArray(opcoes) || opcoes.length < 2) {
      return { error: "É necessário ter pelo menos 2 opções para criar a enquete" };
    }
    for (const opcao of opcoes) {
      if (typeof opcao.texto !== "string" || !opcao.texto.trim()) {
        return { error: "Cada opção precisa ter um texto válido" };
      }
    }
  } catch {
    return { error: "Formato das opções inválido" };
  }

  const supabase = await createClient();

  // Obter usuário autenticado
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (!user || userError) {
    console.error("Usuário não autenticado:", userError?.message);
    return { error: "Usuário não autenticado" };
  }

  // Criar enquete vinculada ao usuário
  const { data: enqueteData, error: enqueteError } = await supabase
    .from("enquetes")
    .insert({ 
      pergunta, 
      user_id: user.id, // Vincula ao usuário criador
      ativa: true 
    })
    .select("id")
    .single();

  if (enqueteError) {
    console.error("Erro ao criar enquete:", enqueteError.message);
    return { error: enqueteError.message };
  }

  // Criar opções vinculadas
  const opcoesToInsert = opcoes.map((opcao: { texto: string }) => ({
    enquete_id: enqueteData.id,
    texto: opcao.texto.trim(),
  }));

  const { error: opcoesError } = await supabase
    .from("opcoes_enquete")
    .insert(opcoesToInsert);

  if (opcoesError) {
    console.error("Erro ao criar opções:", opcoesError.message);
    return { error: opcoesError.message };
  }

  return { success: true, enqueteId: enqueteData.id };
};

// Buscar enquete por ID (retorna pergunta, opções e se este votante já votou)
export const buscarEnquete = async (id: string) => {
  const supabase = await createClient();
  const voterId = await obterVoterId(false);

  const { data, error } = await supabase.rpc("td_enquete", { p_id: id, p_voter: voterId });
  if (error || !data) return { error: error?.message ?? "Enquete não encontrada ou inativa" };
  return {
    success: true as const,
    pergunta: data.pergunta,
    opcoes: data.opcoes,
    jaVotou: Boolean(data.ja_votou),
    opcaoVotada: (data.opcao_votada as string | null) ?? null,
  };
};

export const registrarVoto = async (enqueteId: string, opcaoId: string) => {
  const supabase = await createClient();
  const voterId = await obterVoterId(true);
  if (!voterId) return { error: "Não foi possível identificar o votante" };

  const { error } = await supabase.rpc("td_votar", {
    p_id: enqueteId,
    p_opcao: opcaoId,
    p_voter: voterId,
  });
  if (error) return { error: error.message };
  return { success: true as const };
};

export const buscarResultados = async (enqueteId: string) => {
  const supabase = await createClient();

  const { data: enquete, error: enqueteError } = await supabase
    .from("enquetes")
    .select("pergunta")
    .eq("id", enqueteId)
    .single();

  if (enqueteError) {
    console.error("Erro ao buscar enquete:", enqueteError.message);
    return { error: enqueteError.message };
  }

  const { data: opcoes, error: opcoesError } = await supabase
    .from("opcoes_enquete")
    .select("id, texto")
    .eq("enquete_id", enqueteId);

  if (opcoesError) {
    console.error("Erro ao buscar opções:", opcoesError.message);
    return { error: opcoesError.message };
  }

  const resultados = await Promise.all(
    opcoes.map(async (opcao) => {
      const { count } = await supabase
        .from("respostas_enquete")
        .select("*", { count: "exact", head: true })
        .eq("opcao_id", opcao.id);

      return {
        id: opcao.id,
        texto: opcao.texto,
        votos: count || 0,
      };
    })
  );

  return { 
    success: true,
    pergunta: enquete.pergunta,
    resultados 
  };
};

export const listarEnquetesUsuario = async () => {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (!user || userError) {
    console.error("Usuário não autenticado:", userError?.message);
    return { error: "Usuário não autenticado" };
  }

  const { data: enquetes, error } = await supabase
    .from("enquetes")
    .select("id, pergunta, ativa, criada_em")
    .eq("user_id", user.id)
    .order("criada_em", { ascending: false });

  if (error) {
    console.error("Erro ao listar enquetes:", error.message);
    return { error: error.message };
  }

  return { success: true, enquetes };
};

export const desativarEnquete = async (enqueteId: string) => {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (!user || userError) {
    console.error("Usuário não autenticado:", userError?.message);
    return { error: "Usuário não autenticado" };
  }

  const { error } = await supabase
    .from("enquetes")
    .update({ ativa: false })
    .eq("id", enqueteId)
    .eq("user_id", user.id); 

  if (error) {
    console.error("Erro ao desativar enquete:", error.message);
    return { error: error.message };
  }

  return { success: true };
};

export const deletarEnquete = async (enqueteId: string) => {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (!user || authError) {
    console.error("Usuário não autenticado:", authError?.message);
    return { error: "Usuário não autenticado." };
  }

  const { data: enquete, error: enqueteError } = await supabase
    .from("enquetes")
    .select("id, user_id")
    .eq("id", enqueteId)
    .eq("user_id", user.id)
    .single();

  if (enqueteError || !enquete) {
    console.error("Enquete não encontrada ou não pertence ao usuário:", enqueteError?.message);
    return { error: "Enquete não encontrada ou você não tem permissão para excluí-la." };
  }

  const { error: deleteError } = await supabase
    .from("enquetes")
    .delete()
    .eq("id", enqueteId)
    .eq("user_id", user.id);

  if (deleteError) {
    console.error("Erro ao deletar enquete:", deleteError.message);
    return { error: deleteError.message };
  }

  return { success: true };
};

export const exportarDadosEnquete = async (enqueteId: string) => {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (!user || userError) {
    console.error("Usuário não autenticado:", userError?.message);
    return { error: "Usuário não autenticado" };
  }

  const { data: enquete, error: enqueteError } = await supabase
    .from("enquetes")
    .select("pergunta, user_id, ativa")
    .eq("id", enqueteId)
    .eq("user_id", user.id)
    .single();

  if (enqueteError || !enquete) {
    console.error("Erro ao buscar enquete:", enqueteError?.message);
    return { error: "Enquete não encontrada ou você não tem permissão para exportá-la" };
  }

  const { data: opcoes, error: opcoesError } = await supabase
    .from("opcoes_enquete")
    .select("id, texto")
    .eq("enquete_id", enqueteId);

  if (opcoesError) {
    console.error("Erro ao buscar opções:", opcoesError.message);
    return { error: opcoesError.message };
  }

  const resultados = await Promise.all(
    opcoes.map(async (opcao) => {
      const { count } = await supabase
        .from("respostas_enquete")
        .select("*", { count: "exact", head: true })
        .eq("opcao_id", opcao.id);

      return {
        id: opcao.id,
        texto: opcao.texto,
        votos: count || 0,
      };
    })
  );

  if (!resultados || resultados.length === 0) {
    return { error: "Não foi possível obter os resultados da enquete." };
  }

  const totalVotos = resultados.reduce((total: number, opcao: any) => total + opcao.votos, 0);
  
  let conteudo = `DADOS DA ENQUETE\n`;
  conteudo += `================\n\n`;
  conteudo += `Pergunta: ${enquete.pergunta}\n`;
  conteudo += `Status: ${enquete.ativa ? 'Ativa' : 'Encerrada'}\n`;
  conteudo += `Total de votos: ${totalVotos}\n\n`;
  conteudo += `RESULTADOS:\n`;
  conteudo += `-----------\n`;
  
  resultados.forEach((opcao: any, index: number) => {
    const percentual = totalVotos > 0 ? Math.round((opcao.votos / totalVotos) * 100) : 0;
    conteudo += `${index + 1}. ${opcao.texto}: ${opcao.votos} votos (${percentual}%)\n`;
  });

  conteudo += `\nExportado em: ${new Date().toLocaleString('pt-BR')}\n`;

  return { success: true, conteudo };
};


