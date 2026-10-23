import { NextResponse } from "next/server";
import { configFaltando, createSupabaseAdminClient, donoId } from "@/lib/supabase/admin";

/** Conteúdo de uma versão antiga (o app a aplica e grava como personagem atual). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "id inválido" }, { status: 400 });
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("rpg_versoes").select("dados").eq("id", Number(id)).eq("user_id", donoId()).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "versão não encontrada" }, { status: 404 });
  return NextResponse.json({ dados: data.dados });
}
