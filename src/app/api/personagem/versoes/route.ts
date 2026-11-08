import { NextResponse } from "next/server";
import { configFaltando, createSupabaseAdminClient } from "@/lib/supabase/admin";

const AVISO_MIGRATION = "Falta rodar a migration 004 (versões favoritas) no Supabase: veja supabase/LEIA-ME.md.";
const semColuna = (msg?: string) => !!msg && /favorita|rotulo/.test(msg);

/** Versões do personagem: as favoritas (todas) e as últimas 30 cópias automáticas, com um resumo para escolher qual restaurar. */
export async function GET() {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const supabase = createSupabaseAdminClient();
  const { data: p, error: e1 } = await supabase.from("rpg_personagens").select("id").limit(1);
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  if (!p[0]) return NextResponse.json({ versoes: [] });

  const campos = "id, criado_em, nivel, dados, favorita, rotulo";
  const [fav, rec] = await Promise.all([
    supabase.from("rpg_versoes").select(campos).eq("personagem_id", p[0].id).eq("favorita", true).order("criado_em", { ascending: false }),
    supabase.from("rpg_versoes").select(campos).eq("personagem_id", p[0].id).eq("favorita", false).order("criado_em", { ascending: false }).limit(30),
  ]);
  if (semColuna(fav.error?.message) || semColuna(rec.error?.message)) {
    // banco sem a migration 004: o histórico antigo continua funcionando, sem favoritas
    const { data, error } = await supabase.from("rpg_versoes").select("id, criado_em, nivel, dados").eq("personagem_id", p[0].id).order("criado_em", { ascending: false }).limit(30);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ precisaMigration: true, versoes: data.map((v) => ({ id: v.id, criado_em: v.criado_em, nivel: v.nivel ?? v.dados.nivel, pv: v.dados.pvAtual, itens: v.dados.inv.length, favorita: false, rotulo: null })) });
  }
  const erro = fav.error ?? rec.error;
  if (erro) return NextResponse.json({ error: erro.message }, { status: 500 });

  const todas = [...(fav.data ?? []), ...(rec.data ?? [])];
  return NextResponse.json({
    versoes: todas.map((v) => ({ id: v.id, criado_em: v.criado_em, nivel: v.nivel ?? v.dados.nivel, pv: v.dados.pvAtual, itens: v.dados.inv.length, favorita: !!v.favorita, rotulo: v.rotulo ?? null })),
  });
}

/** Guarda uma cópia do personagem como está AGORA. Por padrão como favorita; `favorita: false` cria um ponto de segurança comum (usado antes de restaurar). */
export async function POST(request: Request) {
  const faltando = configFaltando();
  if (faltando.length) return NextResponse.json({ error: `Falta configurar: ${faltando.join(", ")}` }, { status: 500 });
  const corpo = (await request.json().catch(() => ({}))) as { rotulo?: unknown; favorita?: unknown };
  const rotulo = typeof corpo.rotulo === "string" ? corpo.rotulo.trim().slice(0, 60) : "";
  const favorita = corpo.favorita !== false;
  const supabase = createSupabaseAdminClient();
  const { data: p, error: e1 } = await supabase.from("rpg_personagens").select("id, nome, nivel, dados").limit(1);
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  if (!p[0]) return NextResponse.json({ error: "Não há personagem para guardar." }, { status: 404 });
  const { error } = await supabase.from("rpg_versoes").insert({ personagem_id: p[0].id, nome: p[0].nome, nivel: p[0].nivel, dados: p[0].dados, favorita, rotulo: rotulo || null });
  if (error) return NextResponse.json({ error: semColuna(error.message) ? AVISO_MIGRATION : error.message }, { status: semColuna(error.message) ? 409 : 500 });
  return NextResponse.json({ ok: true });
}
