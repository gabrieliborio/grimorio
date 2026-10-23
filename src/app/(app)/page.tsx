import { Grimorio } from "@/components/grimorio/grimorio";
import { configFaltando, createSupabaseAdminClient, donoId } from "@/lib/supabase/admin";

// depende do banco em tempo real
export const dynamic = "force-dynamic";

export default async function Home() {
  const faltando = configFaltando();
  if (faltando.length) {
    return (
      <main id="app">
        <div className="card aviso">
          <h3>Falta configurar o banco</h3>
          <p>Preencha no arquivo <code>.env.local</code> (e nas variáveis do projeto na Vercel) e reinicie o <code>npm run dev</code>:</p>
          <ul>{faltando.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
          <p className="peq">
            <code>SUPABASE_SECRET_KEY</code>: Supabase → Project Settings → API → chave secreta (service_role). Só no servidor, nunca no Git.<br />
            <code>RPG_USER_ID</code>: Supabase → Authentication → Users → User UID de um usuário seu.
          </p>
        </div>
      </main>
    );
  }
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("rpg_personagens")
    .select("dados")
    .eq("user_id", donoId())
    .order("atualizado_em", { ascending: false })
    .limit(1);

  // Se a leitura falhar NÃO abrimos a criação: criar outro personagem por cima de um erro de rede duplicaria a ficha.
  if (error) {
    return (
      <main id="app">
        <div className="card aviso">
          <h3>Não consegui abrir o banco de dados</h3>
          <p>{error.message}</p>
          <p className="peq">Seus dados não foram tocados. Confira a internet e recarregue a página.</p>
        </div>
      </main>
    );
  }

  return <Grimorio inicial={data[0]?.dados ?? null} />;
}
