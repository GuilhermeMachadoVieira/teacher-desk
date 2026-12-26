"use server";

import { createClient } from "@/lib/utils/supabase/server";

export async function deletarModelo(id: string) {
  if (!id) return { error: "Modelo não informado" };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Usuário não autenticado" };
  }

  const { data, error } = await supabase
    .from("Modelo")
    .update({ deletedAt: new Date().toISOString() })
    .eq("id", id)
    .eq("usuarioId", user.id)
    .is("deletedAt", null)
    .select("id");

  if (error) {
    console.error("Erro ao excluir modelo:", error.message);
    return { error: error.message };
  }

  if (!data || data.length === 0) {
    return { error: "Modelo não encontrado ou sem permissão para excluí-lo" };
  }

  return { success: true };
}
