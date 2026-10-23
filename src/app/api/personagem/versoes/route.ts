import { NextResponse } from "next/server";
import { configFaltando, createSupabaseAdminClient, donoId } from "@/lib/supabase/admin";

/** Últimas versões do personagem (cópias de antes das mudanças), com um resumo para escolher qual restaurar. */
export async function GET() {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const supabase = createSupabaseAdminClient(), dono = donoId();
  const { data: p, error: e1 } = await supabase.from("rpg_personagens").select("id").eq("user_id", dono).limit(1);
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  if (!p[0]) return NextResponse.json({ versoes: [] });

  const { data, error } = await supabase
    .from("rpg_versoes")
    .select("id, criado_em, nivel, dados")
    .eq("personagem_id", p[0].id)
    .order("criado_em", { ascending: false })
    .limit(30);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    versoes: data.map((v) => ({ id: v.id, criado_em: v.criado_em, nivel: v.nivel ?? v.dados.nivel, pv: v.dados.pvAtual, itens: v.dados.inv.length })),
  });
}
