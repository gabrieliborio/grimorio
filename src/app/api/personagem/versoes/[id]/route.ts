import { NextResponse } from "next/server";
import { configFaltando, createSupabaseAdminClient } from "@/lib/supabase/admin";

/** Conteúdo de uma versão antiga (o app a aplica e grava como personagem atual). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "id inválido" }, { status: 400 });
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("rpg_versoes").select("dados").eq("id", Number(id)).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "versão não encontrada" }, { status: 404 });
  return NextResponse.json({ dados: data.dados });
}

/** Marca ou desmarca como favorita (e muda o nome). Favoritas não são apagadas pela limpeza automática. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "id inválido" }, { status: 400 });
  const corpo = (await request.json().catch(() => ({}))) as { favorita?: unknown; rotulo?: unknown };
  const campos: { favorita?: boolean; rotulo?: string | null } = {};
  if (typeof corpo.favorita === "boolean") campos.favorita = corpo.favorita;
  if (typeof corpo.rotulo === "string") campos.rotulo = corpo.rotulo.trim().slice(0, 60) || null;
  if (!Object.keys(campos).length) return NextResponse.json({ error: "nada para mudar" }, { status: 400 });
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("rpg_versoes").update(campos).eq("id", Number(id));
  if (error) return NextResponse.json({ error: /favorita|rotulo/.test(error.message) ? "Falta rodar a migration 004 (versões favoritas) no Supabase: veja supabase/LEIA-ME.md." : error.message }, { status: /favorita|rotulo/.test(error.message) ? 409 : 500 });
  return NextResponse.json({ ok: true });
}
