import { Grimorio } from "@/components/grimorio/grimorio";
import { createSupabaseAdminClient, donoId } from "@/lib/supabase/admin";

// depende do banco em tempo real
export const dynamic = "force-dynamic";

export default async function Home() {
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
