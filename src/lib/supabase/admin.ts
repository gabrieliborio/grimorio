import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/**
 * Cliente do servidor com a chave secreta (ignora o RLS). Só roda no servidor (rotas de API e páginas).
 * O app não tem login nem usuário: TODO acesso ao banco passa por aqui (há uma única linha de personagem).
 * A SUPABASE_SECRET_KEY nunca vai para o navegador nem para o Git.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY (veja .env.local.example).");
  return createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Variáveis de ambiente que ainda não foram preenchidas (para mostrar uma tela clara em vez de um erro). */
export function configFaltando() {
  return ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"].filter((k) => !process.env[k]);
}
