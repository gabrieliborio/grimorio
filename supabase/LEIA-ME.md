# Banco de dados (Supabase)

Tudo do sistema no banco começa com **`rpg_`**, para você achar fácil no painel:

| Item | Para que serve |
|---|---|
| `rpg_personagens` | O personagem (ficha inteira em `dados`, mais `nome` e `nivel`). |
| `rpg_versoes` | Histórico: cópia do personagem antes das mudanças (máx. 1 a cada 5 min, guarda 200). |
| `rpg_antes_de_atualizar` / `rpg_personagens_antes_de_atualizar` | Função e gatilho que criam o histórico. |
| `rpg_personagens_dono`, `rpg_versoes_leitura` | Regras de segurança (RLS): só o seu usuário lê e grava. |

## Passo a passo (uma vez só)
1. No Supabase (o mesmo projeto do `acelerium-relatorio` serve; tudo daqui tem prefixo `rpg_`), abra **SQL Editor**.
2. Rode [migrations/001_rpg_personagens.sql](migrations/001_rpg_personagens.sql) e depois [migrations/002_rpg_um_por_usuario.sql](migrations/002_rpg_um_por_usuario.sql).
3. **Authentication → Users**: copie o **User UID** de um usuário seu. Ele é só o "dono" das linhas (a tabela exige um dono); ninguém faz login.
4. No `.env.local` (e nas variáveis do projeto na Vercel): `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` (Project Settings → API → secret / service_role) e `RPG_USER_ID` (o UID do passo 3). A chave secreta **nunca** vai para o navegador nem para o Git.
5. `npm run dev`. Se tiver um backup `.json`, use **Ajuda → Importar**.

## Como o app usa o banco
- O navegador não fala com o Supabase: ele chama `/api/personagem` (Next.js), que acessa o banco **no servidor** com a chave secreta e sempre filtra por `RPG_USER_ID`.
- As regras de RLS do banco continuam ligadas e fecham a tabela para quem usa a chave pública.
- Sem login, **o site é aberto a quem tiver o endereço**: na Vercel ligue *Deployment Protection* para restringir.
- Cada mudança é gravada ~0,4 s depois (indicador "☁ salvando…" / "⚠ não salvou" no topo). Se falhar, o app avisa e tenta de novo na próxima mudança.
- Se a leitura falhar ao abrir, o app **não** abre a criação (para não duplicar); mostra o erro.
- Dois aparelhos ao mesmo tempo: vale a última gravação.
- **Ajuda → Histórico de versões** restaura um estado antigo.

## Vercel
Importe o repositório; a raiz é a pasta inteira (o CSS usa `design-system/`). Defina as variáveis de ambiente acima e ligue a *Deployment Protection* do projeto.
