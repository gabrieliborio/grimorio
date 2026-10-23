# Grimório do Paladino (app)

Ficha e guia de jogo para um paladino iniciante, em D&D 5e (Livro do Jogador 2014).

## Como abrir
Dê dois cliques em [index.html](index.html) (abre no navegador). Salva sozinho no **banco de dados Supabase** (veja [../banco/LEIA-ME.md](../banco/LEIA-ME.md)); se o banco não estiver configurado, salva só neste navegador. Em Ajuda você exporta o personagem para um arquivo (backup), importa em outro aparelho e restaura versões antigas.

## O que tem
| Aba | Para que serve |
|---|---|
| **Ficha** | PV com botões de dano/cura, CA, iniciativa, atributos, resistências, perícias, condições, exaustão, XP, testes contra a morte. Mostra uma dica do momento. |
| **Combate** | Marcador de turno (movimento, ação, ação bônus, reação), **rolagem de ataque e dano**, Destruição Divina com escolha do espaço, e a lista do **que posso fazer agora** (ações, ações bônus, reações, grátis), com usos restantes. |
| **Magias** | Espaços livres/gastos (toque nos hexágonos), concentração, escolha das magias preparadas (⭐ = indicadas) e conjuração gastando o espaço certo. |
| **Habilidades** | Cura pelas Mãos (poço), usos de Sentido Divino/Canalizar Divindade etc., contadores seus, todas as habilidades liberadas e as que **vêm por aí**. |
| **Inventário** | Armas, armaduras, escudo e itens; equipar recalcula CA e ataque; ouro. |
| **Descanso** | Curto (gasta Dados de Vida, recupera Canalizar Divindade) e longo (recupera tudo). |
| **Subir de nível** | Mostra o que você ganha e pede só as escolhas daquele nível: PV, Estilo de Luta (2), Juramento (3), atributo ou talento (4, 8, 12, 16, 19). Depois lista os próximos passos (magias a preparar, novos espaços). |
| **Ajuda** | Glossário, "seu primeiro combate passo a passo", condições e backup. |

Na primeira vez, um assistente cria o personagem (raça, antecedente, atributos, perícias, equipamento inicial) com sugestões já boas para iniciantes.

## O app aplica as regras por você
Quando a regra não permite algo, o botão fica cinza e mostra o motivo (no texto vermelho ou ao passar o dedo/mouse).

| Regra | Como o app aplica |
|---|---|
| 1 ação, 1 ação bônus e 1 reação por turno; movimento até o deslocamento | **Modo combate** (aba Combate → Iniciar combate). Cada botão gasta o que deve; "Próximo turno" devolve tudo. |
| Ataque Extra | Conta os ataques da ação Atacar (1 ou 2). O terceiro fica bloqueado. |
| Magia com ação bônus | No turno em que você conjura uma, nenhuma outra magia é liberada (e vice-versa). |
| Magias de 1 minuto ou mais para conjurar | Bloqueadas durante o combate. |
| Concentração | Só uma por vez; avisa antes de trocar; cair a 0 PV ou ficar incapacitado encerra; magias de 1 minuto acabam sozinhas após 10 rodadas. |
| Destruição Divina | Só depois de ACERTAR um ataque corpo a corpo com arma; uma por acerto; dados dobram no crítico; teto de 5d8. |
| Magias de Destruição (Trovejante etc.) | Ficam "prontas" e somam o dano no próximo acerto que elas aceitam. |
| Dano | Só depois de um acerto, uma vez por acerto; soma Duelismo, Armas Grandes (rerrola 1–2), Destruição Aprimorada, Auxílio Divino, Marca do Caçador e Ataques Selvagens quando se aplicam. |
| Espaços, usos e poço de cura | Não deixam gastar além do que você tem. |
| Magias preparadas | Limite por Carisma + nível; troca só após descanso longo (ou se o Mestre liberar). |
| Mãos e equipamento | Máximo 2 mãos; escudo não combina com arma de duas mãos; em combate, armadura não se troca, escudo custa 1 ação e sacar arma usa a interação grátis. |
| Condições e exaustão | Aplicam desvantagens, deslocamento 0, falha automática em TR de For/Des, bloqueio de ações quando incapacitado, PV máximo pela metade etc. |
| 0 PV | Testes contra a morte (1 por turno), dano maciço, descanso longo bloqueado sem 1 PV. |
| Subir de nível | Bloqueado em combate; atributos não passam de 20; talentos verificam pré-requisitos. |

## Explicações (ⓘ)
Todo número técnico tem um ⓘ (ou o próprio quadro é tocável). Ele abre o que significa, a **conta com os seus valores** (ex.: Ataque +6 = Força +3 + Proficiência +3) e como usar no jogo. Na aba Ajuda há a lista de todas as explicações.

## Regras seguidas
Segue o Livro do Jogador (2014). Onde o PDF traduzido erra, usa o original: o **Voto de Inimizade** (Juramento de Vingança) é **ação bônus**.

## Limites conhecidos
- Não controla peso carregado nem moedas por tipo (só ouro).
- Raças com escolhas extras (idiomas, truque do alto elfo, ancestral dracônico) mostram o traço, mas você anota a escolha à mão.
- Talentos que dão magias ou manobras (Iniciado em Magia, Adepto Marcial) aparecem só como texto.
- Multiclasse não é suportado (o app é só de Paladino).

## Testes
`node testes/regras.test.js` (lógica das regras) e abrir `testes/ui.html`, `testes/ui2.html` e `testes/banco.html` (banco simulado) no navegador: a página mostra o resultado no fim (sucesso = só "FIM" e um resumo, sem "FALHA" ou "ERRO").

## Visual

O app usa o design system da pasta [`../design-system`](../design-system/README.md): fontes Bevan e Alegreya, tokens de cor e os componentes de lá. O [`estilo.css`](estilo.css) só adapta as classes do app a esse sistema e não tem nenhuma cor própria. Por isso a pasta `design-system` precisa ficar ao lado da pasta `app`.

**Onde fica cada coisa**
- **Leitura e explicações ⓘ:** papel liso. As explicações abrem num pop-up liso.
- **Combate:** acontece no "palco", a mesa de couro escuro. É o único lugar com material.

**Cor = significado**
- **Petróleo:** o que está selecionado (aba, opção, condição ativa, espaço escolhido) e o passo atual.
- **Ametista:** magia (espaços de magia, concentração, Arma Sagrada, magias de destruição).
- **Oliva:** usos de habilidades e movimento.
- **Mostarda:** nível e recompensa.
- **Vermelho (lacre):** só para erro, dano e vida.

**Ícones**
- **Linha:** usados na interface (botões, avisos, textos).
- **Emblema preenchido:** só em status e selos (PV e CA no topo, troféu ao subir de nível).
- O app não usa emojis.

**Outros elementos**
- **Hexágonos:** cheio quer dizer livre; vazado quer dizer gasto.
- **Ação, ação bônus e reação:** com degrau quando estão livres; afundadas e riscadas depois de usadas.
- **Avisos da barra de baixo:** têm um selo na cor do tipo. Vermelho com ✕ quando uma regra impede a ação.
- **Destaque:** um botão em destaque por vez. É o próximo passo; no combate, ele muda conforme a etapa.
- **Tema Dia ou Noite:** segue o sistema. O botão ☀/☾ no topo troca o tema, e a escolha fica salva neste navegador.
