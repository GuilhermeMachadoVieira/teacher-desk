import { createClient } from "@/lib/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Usuário não autenticado." }, { status: 401 });
  }

  const { id } = await params;

  const { data: modelo } = await supabase
    .from("Modelo")
    .select("arquivoPath")
    .eq("id", id)
    .eq("usuarioId", user.id)
    .is("deletedAt", null)
    .maybeSingle();

  if (!modelo?.arquivoPath) return new NextResponse(null, { status: 404 });

  const { data } = await supabase.storage
    .from("arquivos-modelos")
    .createSignedUrl(modelo.arquivoPath, 60);

  if (!data) return new NextResponse(null, { status: 404 });

  return NextResponse.redirect(data.signedUrl, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
