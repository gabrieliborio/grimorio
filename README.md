# Grimório — D&D 5e: Livro do Jogador e o Paladino

Documentação de estudo do **Livro do Jogador de D&D 5ª edição (2014)**, a partir do PDF `~/Documents/PDF/LDJ.pdf` (tradução de fãs, 315 páginas), com um aprofundamento completo na classe **Paladino**.

## 🎮 App: ficha e guia de jogo interativo
App web (Next.js + TypeScript + Tailwind + shadcn/ui + Supabase), na mesma estrutura do `acelerium-relatorio`. Mostra seu inventário, o que pode usar no combate, passivas, espaços de magia, guia de subida de nível e rola ataques e dano por você. O personagem fica no **banco (Supabase)**, nas tabelas `rpg_*`. **Não há login**: o servidor acessa o banco com a chave secreta (veja a segurança abaixo).

```bash
npm install
cp .env.local.example .env.local   # preencha a URL e a chave secreta do Supabase
npm run dev                        # http://localhost:3000
npm test                           # regras (src/lib/rpg)
npm run build
```

| Pasta | O que tem |
|---|---|
| `src/lib/rpg/` | Regras do paladino em TypeScript (`dados`, `magias`, `regras`) + teste |
| `src/components/grimorio/` | Telas em React. O app é um livro: as páginas **Jogar** (turno, ordem de iniciativa, ataques, o que usar agora, descanso), **Ficha** (perícias, sentidos, proficiências e idiomas, defesas, condições, anotações, características), **Preparar** (magias, equipamento, contadores) e **Ajuda** abrem pelas abas de papel no alto do livro; subir de nível em janela; placa do herói no desktop. Só tema claro |
| `src/lib/rpg/fontes.ts` | Página do Livro do Jogador de cada magia, habilidade, talento, raça, antecedente, condição e regra (aparece no ⓘ) |
| `src/app/` | Rotas: `/` (app) e `/api/personagem` (+ `/versoes`) · `src/lib/supabase/admin.ts` é o único acesso ao banco |
| `supabase/migrations/` | SQL das tabelas `rpg_personagens` e `rpg_versoes` ([guia](supabase/LEIA-ME.md)) |
| `design-system/` | Tokens, componentes e ícones do tema Grimório (importados pelo CSS do app) |
| `e2e/` | Teste de ponta a ponta com Supabase simulado ([guia](e2e/LEIA-ME.md)) |

Variáveis de ambiente (também na Vercel): `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SECRET_KEY` (chave secreta, só no servidor). Não há usuário nem login: o banco guarda uma única linha de personagem.

> **Segurança:** sem login, quem souber o endereço do site lê e edita o personagem. Na Vercel, ligue **Deployment Protection** (Vercel Authentication ou senha) no projeto para restringir o acesso.

## 🛡️ Paladino (foco principal)
| # | Arquivo | Conteúdo |
|---|---|---|
| 1 | [paladino/01-classe-completa.md](paladino/01-classe-completa.md) | Tabela da classe, todas as características nível a nível, Destruição Divina em detalhe |
| 2 | [paladino/02-juramentos.md](paladino/02-juramentos.md) | Devoção, Anciões e Vingança: dogmas, magias, Canalizar Divindade, comparação |
| 3 | [paladino/03-magias.md](paladino/03-magias.md) | Todas as magias de paladino e de juramento, com notas e listas sugeridas |
| 4 | [paladino/04-regras-e-interacoes.md](paladino/04-regras-e-interacoes.md) | Rulings, Sage Advice, montaria, multiclasse, **erros da tradução** |
| 5 | [paladino/05-builds-e-otimizacao.md](paladino/05-builds-e-otimizacao.md) | Atributos, raças, talentos, 4 builds, multiclasses, matemática de dano |
| 6 | [paladino/06-tatica-e-interpretacao.md](paladino/06-tatica-e-interpretacao.md) | Como jogar em combate e como interpretar o juramento |
| 7 | [paladino/07-paladino-2024.md](paladino/07-paladino-2024.md) | O que mudou no paladino das regras de 2024 |
| 8 | [paladino/08-outros-livros.md](paladino/08-outros-livros.md) | Juramentos e opções de outros livros (Xanathar, Tasha, DMG…) |
| 9 | [paladino/09-ficha-exemplo.md](paladino/09-ficha-exemplo.md) | Personagem pronto, do nível 1 ao 5 |
| 10 | [paladino/10-guia-de-opcoes.md](paladino/10-guia-de-opcoes.md) | **Todas as opções de jogo**: criação, nível, ações, ataques, armas, passivas, recursos |

## 📖 Livro do Jogador (resumo completo)
| # | Arquivo | Capítulos |
|---|---|---|
| 0 | [livro-do-jogador/00-sobre-a-edicao.md](livro-do-jogador/00-sobre-a-edicao.md) | Sobre o PDF, a 5e e a estrutura do livro |
| 1 | [livro-do-jogador/01-criacao-de-personagem.md](livro-do-jogador/01-criacao-de-personagem.md) | Cap. 1 Criação · Cap. 4 Personalidade e Antecedentes |
| 2 | [livro-do-jogador/02-racas.md](livro-do-jogador/02-racas.md) | Cap. 2 Raças |
| 3 | [livro-do-jogador/03-classes.md](livro-do-jogador/03-classes.md) | Cap. 3 Classes (visão geral das 12) |
| 4 | [livro-do-jogador/04-equipamento.md](livro-do-jogador/04-equipamento.md) | Cap. 5 Equipamento |
| 5 | [livro-do-jogador/05-multiclasse-e-talentos.md](livro-do-jogador/05-multiclasse-e-talentos.md) | Cap. 6 Multiclasse e os 42 talentos |
| 6 | [livro-do-jogador/06-regras-de-jogo.md](livro-do-jogador/06-regras-de-jogo.md) | Caps. 7–9 Habilidades, Aventura, Combate |
| 7 | [livro-do-jogador/07-conjuracao-e-magias.md](livro-do-jogador/07-conjuracao-e-magias.md) | Caps. 10–11 Conjuração e Magias |
| – | [livro-do-jogador/indice-de-magias.md](livro-do-jogador/indice-de-magias.md) | Índice das 361 magias (gerado do PDF) |
| 8 | [livro-do-jogador/08-apendices.md](livro-do-jogador/08-apendices.md) | Condições, Deuses, Planos, Criaturas |
| – | [VALIDACAO.md](VALIDACAO.md) | O que está e o que não está no PDF |
| – | [livro-do-jogador/glossario-pt-en.md](livro-do-jogador/glossario-pt-en.md) | Termos da tradução ↔ inglês |

## Resumo em 10 linhas: o que todo paladino precisa saber
1. **For e Car** são seus atributos; Con logo atrás.
2. **Destruição Divina** se decide **depois de acertar**: guarde-a para **críticos** e para inimigos que precisam cair agora.
3. Destruição Divina **não é magia**; as "magias de Destruição" **são** (ação bônus + concentração).
4. **Aura de Proteção** (nível 6) soma o Car a **todos os TR** do grupo a 3 m: fiquem juntos.
5. **Canalizar Divindade** volta no **descanso curto**: use em todo combate importante.
6. **Cura pelas Mãos**: 1 ponto levanta um aliado caído.
7. Conjure **Ajuda** de manhã e **Bênção** no início das lutas.
8. Leve um **diamante de 300 po** para *Revivificar* (nível 9+).
9. O juramento é **sua história**: combine com o Mestre o que significa quebrá-lo.
10. Confirme com a mesa se as regras são de **2014** (este livro) ou **2024**; o paladino mudou bastante.
