# Grimório · design system

O sistema visual do Grimório, um caderno de mesa para estudar D&D 5e. **Calmo como um livro, vivo como uma mesa de jogo**: a documentação é papel liso e tipografia; os componentes de jogo aparecem num palco de couro escuro, com pergaminho, lacre, fitas e controles que afundam quando você aperta.

**Para ver tudo funcionando, abra o [index.html](index.html) com duplo clique.** É um arquivo único, sem servidor e sem internet: CSS, JavaScript e fontes estão dentro dele, então pode ser movido ou enviado sozinho.

| Arquivo ou pasta | O que é |
|---|---|
| `index.html` | Página de referência autocontida. Gerada: não edite à mão |
| `tokens.css` | Fonte única de cores (temas Dia e Noite), espaçamento, formas, profundidade, movimento e tipografia |
| `componentes.css` | Todos os componentes, usando apenas tokens (nenhum `#hex`) |
| `icons.js` | Ícones de linha (`ico()`) e emblemas preenchidos (`emb()`) |
| `fontes/` | Bevan e Alegreya (`.ttf`, licença OFL) |
| `origem/pagina.html` | Modelo da página de referência |
| `origem/montar.py` | Gera o `index.html` embutindo tudo o que está acima |

**Depois de editar** `tokens.css`, `componentes.css`, `icons.js` ou `origem/pagina.html`, rode `python3 origem/montar.py` (só precisa do Python 3).

Para usar num projeto: importe `fontes/fontes.css`, `tokens.css` e `componentes.css`, e carregue `icons.js`.

## Princípios

1. **Calmo por padrão.** Papel liso, tinta escura e espaço em branco. A cor aparece para dizer algo, não para enfeitar.
2. **Jogo no palco.** Materiais, brilho e degraus ficam nos componentes de jogo (ficha, barras, trilha, lacre, dado), sempre sobre o `.palco`. A documentação e as telas de leitura não usam material.
3. **Um destaque por tela.** Um selo de lacre, ou uma fita, ou o botão principal. Se tudo brilha, nada brilha.
4. **O hexágono é o motivo.** Vem do d20 e marca slots, níveis, waypoints e o início de cada seção.

## De onde vem

| Fonte | O que herdamos |
|---|---|
| **Quest** (`../../quest/design-system`) | Nomes dos tokens (`--bg --card --soft --line --tx --mut --acc --gold --ok --bad`), ícones de linha de 2px com tema de RPG, cores pastel por categoria via `color-mix`, o tom calmo, as regras anti-quebra e a estrutura de pastas |
| **Duolingo** (`../../design-system-duolingo`) | Controles com degrau sólido que afundam ao toque, retorno imediato (cor + ícone + texto), barra de progresso, trilha de capítulos, emblemas preenchidos em tom duplo, escala de movimento com ultrapassagem |
| **Referências de jogo** | Pergaminho com moldura, couro, lacre, fitas, pendões, slots hexagonais, barras de vida, mana e XP, medalhões e a paleta retrô quente (bege `#DCC9A9`, lacre `#B83A2D`, musgo `#4E6851`) |

### Conflitos e decisões

| Tema | Quest | Duolingo | Decisão no Grimório |
|---|---|---|---|
| Profundidade | Uma sombra só | 3D em tudo que se aperta | **Superfícies planas**; **só controles** (botões, opções, medalhões, waypoints) têm degrau sólido |
| Borda | 1px | 2px | **Painéis e cartões 1px**; **controles 2px** (`--bw`) |
| Caixa alta | Proibida | Botões em caixa alta | **Sem caixa alta**. O peso vem da Alegreya 800 |
| Ícones | Linha de 2px | Preenchidos coloridos | **Os dois, com funções diferentes**: linha na interface, emblema no jogo |
| Cor primária | Cobalto | Verde | **Musgo**, que é também a cor de acerto |
| Material | Nenhum | Nenhum | Material só no palco; pregos, moldura e fita são exceção (`.pregos`, `.com-fita`) |

## Superfícies

| Superfície | Classe | Uso |
|---|---|---|
| **Página** | `body` (`--bg`) | Documentação, leitura, formulários. Papel liso no Dia, couro escuro na Noite |
| **Palco** | `.palco` | Mesa escura onde o jogo acontece: ficha, inventário, lição, trilha, recompensas. Dentro dele, os tokens de texto viram claros |
| **Pergaminho** | `.perg` | Painel de leitura dentro do jogo. Dentro dele, os tokens viram "papel" nos dois temas |
| **Placa de couro** | `.placa` | Status, recursos, dicas de item |

## Navegação

O menu é um componente do sistema: barra fina de couro no topo e sumário com marcador de fita.

| Peça | Classe | Comportamento |
|---|---|---|
| Barra | `.cabecalho` + `.cabecalho-in` | Fixa no topo, 60px, couro com fio dourado. Igual nos dois temas |
| Marca | `.marca` | Emblema d20, "Grimório" em Bevan e o nome da área em itálico |
| Botão de ícone | `.icone-btn` | Círculo de 38px com aro fino. Usado no tema |
| Sumário lateral | `.sumario` | A partir de 1024px. Índice de livro com régua à esquerda; a seção atual (`aria-current`) ganha um **marcador de fita** em petróleo (posição atual) sobre a régua |
| Sumário no celular | `.sumario-movel` (`<details>`) | Abaixo de 1024px. Botão "Sumário" que abre um painel; o item atual tem fio de petróleo. Fecha ao escolher, ao tocar fora ou com Esc. Abaixo de 380px vira só o ícone de pergaminho |

## Cores

### Cores de jogo (iguais nos dois temas)

Cada uma tem **sombra sólida** (`--x-sh`), **texto sobre ela** (`--on-x`) e **texto dela sobre fundo claro** (`--x-tx`, que clareia na Noite e escurece dentro do pergaminho).

| Token | Hex | Papel |
|---|---|---|
| `--musgo` (`--acc`, `--ok`) | `#4E6851` | Ação principal, progresso, acerto |
| `--lacre` (`--bad`) | `#B83A2D` | Erro, dano, vida, perigo. Nunca para marcar posição |
| `--petroleo` (`--info`) | `#2A7173` | Seleção e posição atual (aba, opção escolhida, marcador do sumário, waypoint atual), informação, foco do teclado |
| `--mostarda` (`--gold`) | `#E1A730` | Recompensa, moeda, nível, XP |
| `--ametista` (`--epic`) | `#6F4A93` | Magia (espaços de magia, mana, tomos), raro, especial |
| `--oliva` | `#6E7326` | Barras de recurso |

Uma cor, um significado. Não reaproveite uma cor para outra função.

### Materiais

`--perg #F3E8CF` · `--perg-2 #E8D8B6` · `--perg-ink #3B2619` · `--perg-mut #735A40` · `--perg-line #B89B6A` · `--bege #DCC9A9` · `--couro #241812` · `--couro-2 #33231A` · `--madeira #6A4630` · `--madeira-2 #4A3022` · `--aro #C99A3E` · `--placa #2A1B13` · `--on-placa #F0E3C6` · `--mostarda-ink #7A5410`

### Tema

| Token | Dia | Noite | Papel |
|---|---|---|---|
| `--bg` | `#EADFC4` | `#1B120D` | Página |
| `--card` | `#FAF3E1` | `#2B1E16` | Cartões e campos |
| `--soft` | `#E4D5B2` | `#372719` | Áreas discretas |
| `--line` | `#C7B084` | `#5A4030` | Bordas |
| `--tx` | `#3B2619` | `#F0E3C6` | Texto |
| `--mut` | `#715A40` | `#BDA886` | Legendas |
| `--palco` | `#2A1B13` | `#0F0906` | Mesa do jogo |

O tema segue o sistema; `data-theme="light"` ou `"dark"` em `<html>` força a escolha. Todos os pares de texto e fundo passam em contraste AA (texto sobre cor de jogo ≥ 4,5:1; texto principal ≥ 7:1).

### Escolas de magia e raridade

Em tom pastel: `color-mix(in srgb, var(--esc-x) 18%, transparent)` no fundo e ponto cheio. Escolas: `--esc-abjuracao #3C6EA8`, `adivinhacao #2A7173`, `conjuracao #C8891A`, `encantamento #B8507A`, `evocacao #B83A2D`, `ilusao #6F4A93`, `necromancia #5A6B2E`, `transmutacao #D0702A`. Raridade: `--rar-comum #8A7B66`, `incomum #4E6851`, `raro #3C6EA8`, `muito-raro #6F4A93`, `lendario #E1A730`.

## Tipografia

Duas famílias, papéis claros.

| Fonte | Variável | Uso |
|---|---|---|
| **Bevan** | `--display` | **Só** títulos de página e de seção e números grandes (nível, moedas, dado, lacre) |
| **Alegreya** | `--body` | Todo o resto: texto (500), rótulos (700), botões, menu, abas e títulos de bloco (800) |

| Papel | Especificação |
|---|---|
| Título de página | Bevan, `clamp(42px, 6vw, 64px)`, 1,08 |
| Título de seção | Bevan, `clamp(28px, 3.2vw, 34px)` |
| Título de bloco | Alegreya 800, 22px |
| Texto | Alegreya 500, 18px, entrelinha 1,65, até 64 caracteres por linha |
| Botão e menu | Alegreya 800, 17px |
| Legenda | Alegreya 500, 15px, em `--mut` |

Sem caixa alta. Frases em caixa de frase.

## Espaço, forma, profundidade e movimento

| Token | Valor | Uso |
|---|---|---|
| `--s-1` … `--s-9` | 4, 8, 12, 16, 24, 32, 48, 64, 96 px | Todo espaçamento. Seções separadas por `--s-8` |
| `--r` | 14px | Palcos, painéis e pop-ups |
| `--r2` | 9px | Blocos internos, slots, avisos |
| `--rb` | 10px | Botões e opções de resposta |
| `--pill` | 99px | Etiquetas, barras, botão do sumário |
| `--bw` | 2px | Borda dos controles |
| `--moldura` | 3px | Moldura de madeira do pergaminho |
| `--press` / `--press-lg` | 4px / 8px | Degrau dos controles / waypoints |
| `--t-fast` `--t` `--t-slow` `--t-celebrate` | 100, 200, 320, 600 ms | Apertar; hover, retorno e marcador; pop-ups; conquistas |
| `--ease` / `--pop` | `cubic-bezier(.4,0,.2,1)` / `(.34,1.56,.64,1)` | Geral / com ultrapassagem |

O degrau é uma faixa sólida, não `box-shadow` com blur:

```css
.btn { box-shadow: 0 var(--press) 0 var(--c-sh); }
.btn:active { transform: translateY(var(--press)); box-shadow: 0 0 0 var(--c-sh); }
```

Respeita `prefers-reduced-motion`.

## Ícones

Dois estilos, cada um com um lugar. A regra é **onde** o ícone está, não o que ele desenha.

| Onde | Estilo | Exemplos |
|---|---|---|
| Botões, menu, campos, retorno | **Linha** | Rolar o d20 (`dice`), Adicionar (`plus`), Fechar (`x`), Sumário (`list`), tema (`moon`/`sun`) |
| Medalhões (ações de jogo) | **Linha** | Ouvir (`sound`), Pausar (`pause`) |
| Slots, hexágonos, barras, recursos, status | **Emblema** | Itens, vida, moeda, waypoint concluído (`certo`) ou bloqueado (`cadeado`) |
| Recompensa e marca | **Emblema** | Lição completa (`trofeu`), marca do Grimório (`d20`) |

| Estilo | Como usar | Desenho |
|---|---|---|
| **Linha** | `ico('check')` ou `<i data-ico="check">` | Traço de 2px, pontas redondas, grade 24×24, `currentColor` |
| **Emblema** | `emb('coracao')` ou `<i data-emb="coracao">` | Preenchido, tom duplo por overlay preto/branco translúcido, grade 32×32 |

**Nomes:** ícones de linha usam nomes em inglês, herdados do Quest (copiar um ícone de lá funciona sem renomear). Emblemas usam nomes em português.

**Cor do emblema é o significado**, pela mesma tabela das cores de jogo; itens de equipamento usam a cor do material:

| Cor | Emblemas |
|---|---|
| Lacre (vida) | `coracao` `pocao` |
| Mostarda (recompensa, nível, marca) | `faisca` `moeda` `trofeu` `estrela` `bau` `chama` `d20` |
| Ametista (magia) | `gota` `tomo` |
| Musgo (acerto) | `certo` |
| Bege (aço e papel) | `espada` `escudo` `pergaminho` `cadeado` |
| Aro (latão) | `chave` |

**Tamanho pelo contexto**, nunca com `style` inline: 20px no texto e em botões; 28px em `.slot` e `.hex`; 20px em `.hex.sm`; 40px em `.hex.lg`; 22px em `.medalhao`. Emblemas foram desenhados para fundo escuro: sobre papel, ponha-os dentro de `.hex` ou `.slot`.

**Retorno:** acerto e erro usam ícone de linha num selo da cor (`.retorno-ic` com `check` ou `x`); recompensa usa emblema (`trofeu`). Nunca um emblema sem relação com o sentido (por exemplo, escudo para erro).

O SVG recebe as classes `emb` e o nome, por isso **nenhum componente pode ter o nome de um emblema** (veja a regra 2).

## Componentes

As cores se aplicam com `.c-musgo`, `.c-lacre`, `.c-petroleo`, `.c-mostarda`, `.c-ametista` ou `.c-oliva`, que definem `--c`, `--c-sh`, `--c-on` e `--c-tx`.

| Grupo | Classes |
|---|---|
| Navegação | `.cabecalho` `.marca` `.icone-btn` `.sumario` `.sumario-movel` |
| Documentação | `.secao` `.secao-cab` `.card` `.tag` |
| Superfícies e materiais | `.palco` `.perg` (`.pregos`, `.com-fita`) `.placa` `.madeira` `.fita` `.lacre` (`.ouro`) `.hex` (`.sm .lg .vazio`) `.slot` `.pendao` `.cartela` |
| Controles | `.btn` (`.sm .block .fantasma`) `.medalhao` `.abas`/`.aba` `.campo` `.rotulo` `.ajuda` `.interruptor` `.linha-opcao` `.opt` `.retorno` (`.retorno-ic`) |
| Dados do jogo | `.barra` `.coracoes` `.recurso` `.missao` `.balao` `.item-placa` |
| Trilha | `.mapa` `.trilha` `.ponto` (`.feito .atual .bloqueado`) |

| Botão | Classe | Quando usar |
|---|---|---|
| Principal | `.btn.c-musgo` | A ação principal da tela. Uma por tela |
| Perigo | `.btn.c-lacre` | Confirmar algo destrutivo ou reconhecer um erro |
| Neutro | `.btn` | Voltar, pular, cancelar |
| Fantasma | `.btn.fantasma` | Ação terciária |
| Desabilitado | `:disabled` | Conferir, antes de escolher uma resposta |

## Regras para não quebrar a identidade

1. **Nunca use `#hex` num componente.** Use um token; se não existir, crie em `tokens.css` e defina o valor da Noite se preciso. Sombras usam `color-mix(in srgb, black N%, transparent)`.
2. **Antes de criar uma classe, procure se o nome já existe**, inclusive entre os nomes de emblema. `.chave` era o interruptor e colidiu com o emblema da chave; hoje é `.interruptor`. Prefira nomes com contexto (`.item-placa`, `.sumario-movel`).
3. **Classes de cor (`.c-*`) vêm por último** em `componentes.css`, para vencer os padrões de `.btn`, `.barra` e `.fita`.
4. **Um destaque por tela.**
5. **Material só no palco.** Pergaminho, couro, fita e lacre não entram na documentação nem em telas de leitura simples.
6. **Bevan só em títulos e números grandes.** Botões, menu, abas e rótulos usam Alegreya.
7. **Ícone pelo lugar:** linha em botões, menu, campos, retorno e medalhões; emblema em slots, hexágonos, barras e recompensas. Emblema novo precisa de cor definida em `componentes.css`.
8. **Texto da interface:** verbos claros (Conferir, Continuar, Salvar), frases curtas, caixa de frase. Erro diz o que houve e como resolver, sem pedir desculpas. Uma ação mantém o mesmo nome em todo o fluxo.
9. **Acessibilidade:** foco visível, alvos de toque de 38px ou mais (um controle menor no visual, como o "+" do recurso, estende a área com `::before`), estado nunca só por cor, `aria-live` nos retornos, `aria-current` no sumário.
10. **Seleção e posição atual são sempre petróleo.** Aba ativa, opção escolhida, marcador do sumário e waypoint atual usam a mesma cor; lacre fica só para erro, dano e vida.

## O que ainda não existe

- **Logo e símbolo do Grimório.** O d20 hexagonal da barra e do favicon é provisório.
- **Arquivos de marketing** (avatares, capa, imagem de compartilhamento), que o Quest tem.
- **Ilustrações de jogo:** papel, couro e lacre são feitos em CSS e não substituem arte.
