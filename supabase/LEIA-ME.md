# Banco de dados (Supabase)

Tudo do sistema no banco começa com **`rpg_`**, para você achar fácil no painel:

| Item | Para que serve |
|---|---|
| `rpg_personagens` | O personagem (ficha inteira em `dados`, mais `nome` e `nivel`). |
| `rpg_versoes` | Histórico: cópia do personagem antes das mudanças (máx. 1 a cada 5 min, guarda 200) e as versões **favoritas** (`favorita`, com `rotulo` opcional), que nunca são apagadas. |
| `rpg_antes_de_atualizar` / `rpg_personagens_antes_de_atualizar` | Função e gatilho que criam o histórico. |
| `rpg_personagens_dono`, `rpg_versoes_leitura` | Regras de segurança (RLS): só o seu usuário lê e grava. |

## Passo a passo (uma vez só)
1. No Supabase (o mesmo projeto do `acelerium-relatorio` serve; tudo daqui tem prefixo `rpg_`), abra **SQL Editor**.
2. Rode, nesta ordem, [001](migrations/001_rpg_personagens.sql), [002](migrations/002_rpg_um_por_usuario.sql), [003](migrations/003_rpg_sem_dono.sql) e [004](migrations/004_rpg_versoes_favoritas.sql). A 003 tira o "dono" das tabelas (não há usuário) e garante uma única linha de personagem. A 004 acrescenta as **versões favoritas**; sem ela o histórico funciona, só que sem a estrela.
3. No `.env.local` (e nas variáveis do projeto na Vercel): `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SECRET_KEY` (Project Settings → API → chave secreta). A chave secreta **nunca** vai para o navegador nem para o Git.
4. `npm run dev`. Se tiver um backup `.json`, use **Ajuda → Importar**.

## Como o app usa o banco
- O navegador não fala com o Supabase: ele chama `/api/personagem` (Next.js), que acessa o banco **no servidor** com a chave secreta.
- As regras de RLS do banco continuam ligadas: sem dono, a chave pública (anon) não enxerga nada. Só o servidor do app lê e grava.
- Sem login, **o site é aberto a quem tiver o endereço**: na Vercel ligue *Deployment Protection* para restringir.
- Cada mudança é gravada ~0,4 s depois (indicador "☁ salvando…" / "⚠ não salvou" no topo). Se falhar, o app avisa e tenta de novo na próxima mudança.
- Se a leitura falhar ao abrir, o app **não** abre a criação (para não duplicar); mostra o erro.
- Dois aparelhos ao mesmo tempo: vale a última gravação.
- **Ajuda → Histórico de versões** restaura um estado antigo. A estrela marca uma versão como favorita (não é apagada pela limpeza automática) e **Guardar a ficha de agora** cria uma favorita com o nome que você der. Antes de restaurar, o app guarda o estado atual ("Antes de restaurar").

## Vercel
Importe o repositório; a raiz é a pasta inteira (o CSS usa `design-system/`). Defina as variáveis de ambiente acima e ligue a *Deployment Protection* do projeto.
