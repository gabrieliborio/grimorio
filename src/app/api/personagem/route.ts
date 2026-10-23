import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Personagem } from "@/lib/rpg/types";

const MAX_BYTES = 500_000;

/** Validação mínima do formato (a proteção real é o RLS: só o dono grava na própria linha). */
function valido(d: unknown): d is Personagem {
  if (!d || typeof d !== "object") return false;
  const p = d as Partial<Personagem>;
  return typeof p.nome === "string" && p.nome.length > 0 && Number.isInteger(p.nivel) && p.nivel! >= 1 && p.nivel! <= 20 && !!p.atr && typeof p.atr === "object" && Array.isArray(p.inv);
}

/** Grava o personagem do usuário logado (cria na primeira vez). */
export async function PUT(request: Request) {
  const texto = await request.text();
  if (texto.length > MAX_BYTES) return NextResponse.json({ error: "Personagem grande demais" }, { status: 413 });
  let corpo: { dados?: unknown };
  try {
    corpo = JSON.parse(texto);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  if (!valido(corpo.dados)) return NextResponse.json({ error: "Personagem inválido" }, { status: 400 });
  const dados = corpo.dados;

  const supabase = await createSupabaseServerClient();
  const campos = { nome: dados.nome, nivel: dados.nivel, dados };

  const { data: existente, error: erroLer } = await supabase.from("rpg_personagens").select("id").order("atualizado_em", { ascending: false }).limit(1);
  if (erroLer) return NextResponse.json({ error: erroLer.message }, { status: 500 });

  const r = existente[0]
    ? await supabase.from("rpg_personagens").update(campos).eq("id", existente[0].id)
    : await supabase.from("rpg_personagens").insert(campos);
  if (r.error) return NextResponse.json({ error: r.error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

/** Apaga o personagem (o histórico de versões continua). */
export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("rpg_personagens").delete().not("id", "is", null);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
