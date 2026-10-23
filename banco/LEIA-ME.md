# Banco de dados (Supabase)

Tudo do sistema no banco começa com **`rpg_`**, para você achar fácil no painel:

| Item | Para que serve |
|---|---|
| `rpg_personagens` | O personagem (ficha inteira em `dados`, mais `nome` e `nivel`). |
| `rpg_versoes` | Histórico: cópia do personagem antes das mudanças (máx. 1 a cada 5 min, guarda 200). |
| `rpg_antes_de_atualizar` / `rpg_personagens_antes_de_atualizar` | Função e gatilho que criam o histórico. |
| `rpg_personagens_dono`, `rpg_versoes_leitura` | Regras de segurança (RLS): só o seu usuário lê e grava. |

## Passo a passo (uma vez só)
1. Em supabase.com, crie um **projeto** (plano gratuito).
2. **SQL Editor** → cole todo o [supabase.sql](supabase.sql) → **Run**.
3. **Authentication → Users → Add user**: crie o seu e-mail e senha (marque "Auto Confirm User").
4. **Authentication → Sign In / Providers**: desligue **"Allow new users to sign up"**. Assim só o usuário que você criou entra.
5. **Project Settings → API**: copie a **Project URL** e a chave **anon / publishable**.
6. Cole as duas em [../app/config.js](../app/config.js). Elas são públicas por desenho: quem protege os dados é o login e o RLS. **Nunca** use a chave `service_role` ali.
7. Abra o app, entre com seu e-mail e senha. Se tinha um personagem em arquivo, use **Ajuda → Importar**.

## Como o app usa o banco
- Cada mudança é gravada ~0,4 s depois (indicador "☁ salvando…" / "⚠ não salvou" no topo).
- Se a gravação falhar, o app avisa e tenta de novo na próxima mudança. Sem internet ele não guarda nada no navegador.
- Se a leitura falhar ao abrir, o app **não** abre a criação de personagem (para não duplicar); mostra o erro e "Tentar de novo".
- Dois aparelhos ao mesmo tempo: vale a última gravação. Evite editar nos dois juntos.
- **Ajuda → Histórico de versões** restaura um estado antigo.

## Vercel
Na Vercel, a raiz do projeto é a pasta `grimorio` (o app usa `../design-system`). Não precisa de variável de ambiente: a URL e a chave pública ficam em `app/config.js`.
