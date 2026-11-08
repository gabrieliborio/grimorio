// Explicações dos termos técnicos e contas (botões ⓘ).
// Cada entrada devolve { t: título, o: o que é, conta?: {total, partes, notas}, uso?: como usar no jogo }
import { D, Fontes, M, R, type Attr, type Fonte, type Personagem } from "@/lib/rpg";
import type { Ui } from "./store";

/** Ações que qualquer um pode fazer no turno (texto completo do ⓘ). */
export const ACOES_COMUNS: Record<string, [string, string]> = {
  esquivar: ["Esquivar", "Até o início do seu próximo turno, ataques contra você (de quem você vê) têm desvantagem e você faz testes de resistência de Destreza com vantagem. O efeito acaba se você ficar incapacitado ou com deslocamento 0."],
  ajudar: ["Ajudar", "Um aliado ganha vantagem no próximo teste da tarefa em que você ajuda, ou no próximo ataque contra uma criatura a até 1,5 m de você, até o início do seu próximo turno."],
  disparada: ["Disparada", "Você ganha movimento extra igual ao seu deslocamento neste turno."],
  desengajar: ["Desengajar", "Pelo resto do turno, seu movimento não provoca ataques de oportunidade."],
  esconder: ["Esconder", "Teste de Destreza (Furtividade) para se esconder. Você precisa estar fora da vista de quem procura você."],
  procurar: ["Procurar", "Você procura algo: teste de Sabedoria (Percepção) ou de Inteligência (Investigação), como o Mestre pedir."],
  objeto: ["Usar um objeto", "Usar um objeto que pede ação (beber uma poção, acender uma tocha) ou fazer uma segunda interação com objeto no mesmo turno."],
  preparar: ["Preparar", "Escolha um gatilho e uma ação. Se o gatilho acontecer antes do seu próximo turno, você age usando a reação. Preparar uma magia exige concentração e já gasta o espaço."],
  manobra: ["Agarrar ou Empurrar", "No lugar de um dos ataques da ação Atacar: seu Atletismo contra o Atletismo ou a Acrobacia do alvo (no máximo um tamanho maior que você). Agarrar: o deslocamento dele vira 0. Empurrar: ele cai no chão ou é afastado 1,5 m."],
  oportunidade: ["Ataque de oportunidade", "Quando uma criatura hostil que você vê sai do seu alcance, você pode usar a reação para fazer um ataque corpo a corpo contra ela. Quem usa Desengajar não provoca."],
};

const todasFeats = () => [...D.classe, ...Object.values(D.juramentos).flatMap((j) => j.feats)];

function fonteDe(k: string, a: string): Fonte | undefined {
  switch (k) {
    case "magia": return Fontes.FONTE_MAGIA[M[+a]?.n ?? ""];
    case "estilo": return Fontes.FONTE_ESTILO[a];
    case "cond": return Fontes.FONTE_CONDICAO[a];
    case "per": { const p = D.pericias.find((x) => x[0] === a); return p && Fontes.fontePericia(a, p[2]); }
    case "feat": return Fontes.FONTE_FEAT[a];
    case "tal": return Fontes.FONTE_TALENTO[a];
    case "raca": return Fontes.FONTE_RACA[a];
    case "ant": return Fontes.FONTE_ANTECEDENTE[a];
    case "jur": return Fontes.FONTE_JURAMENTO[a];
    case "acaoc": return Fontes.FONTE_REGRA[a === "objeto" ? "usarObjeto" : a];
    default: return Fontes.FONTE_REGRA[k];
  }
}

export interface Conta {
  total: number | string;
  partes: [string, number | string][];
  notas: string[];
  soLista?: boolean;
}
export interface Explic {
  t: string;
  o: string;
  conta?: Conta | null;
  unid?: string;
  uso?: string;
  /** onde a regra está no Livro do Jogador */
  fonte?: Fonte;
}

export const fmt = (v: number | string) => (typeof v === "number" ? R.sinal(v) : v);

export function explicar(chave: string, C: Personagem, ui: Ui): Explic | null {
  const [k, arg = ""] = chave.split(":") as [string, string | undefined, ...string[]];
  const item = (id: string) => (id === "des" ? null : (C.inv.find((i) => i.id === +id) ?? null));
  const sl = (n: number) => R.sinal(n);

  const X: Record<string, (a: string) => Explic> = {
    pv: () => ({ t: "Pontos de Vida (PV)", o: 'São a sua "vida". Quando você sofre dano, perde PV. Chegou a 0, você cai inconsciente e começa a fazer testes contra a morte. Cura devolve PV, mas nunca acima do máximo.', conta: R.pvPartes(C), unid: " PV", uso: 'Toque em "Recebi dano" quando o Mestre disser que você foi atingido, e em "Fui curado" quando alguém curar você.' }),
    dv: () => ({ t: "Dados de Vida", o: `Você tem 1 Dado de Vida (d10) por nível: ${C.nivel} no total. Num descanso curto, gaste quantos quiser: cada um cura 1d10 + Constituição (${sl(R.m(C, "con"))}).`, uso: "Os gastos voltam pela metade (no mínimo 1) no descanso longo." }),
    temp: () => ({ t: "PV temporários", o: 'Uma "armadura de vida" extra. O dano tira primeiro destes pontos. Não se somam: se ganhar novos, fica com o maior valor. Curas não os recuperam e eles somem no descanso longo.' }),
    ca: () => ({ t: "Classe de Armadura (CA)", o: "Mede o quão difícil é acertar você. O inimigo rola d20 + bônus de ataque: se o total for IGUAL OU MAIOR que sua CA, ele acerta.", conta: R.caPartes(C), uso: "Equipar armadura e escudo na aba Inventário muda este número." }),
    ini: () => ({ t: "Iniciativa", o: "Decide quem age primeiro no combate. No começo da luta, todos rolam d20 + iniciativa; a ordem vai do maior para o menor.", conta: R.iniPartes(C) }),
    desloc: () => ({ t: "Deslocamento", o: "Quantos metros você anda no seu turno. 1 quadrado do mapa = 1,5 m. Você pode dividir o movimento antes e depois da ação.", conta: R.deslocPartes(C), unid: " m", uso: "Terreno difícil custa o dobro. Rastejar (caído) custa o dobro. Levantar do chão custa metade do deslocamento. A ação Disparada dá outro deslocamento inteiro." }),
    prof: () => ({ t: "Bônus de proficiência", o: "Um bônus que cresce com o nível e é somado em tudo em que você é TREINADO: ataques com armas, testes de resistência de Sabedoria e Carisma, perícias marcadas com ● e a CD das suas magias.", conta: { total: R.prof(C.nivel), partes: [["Níveis 1–4", 2], ["Níveis 5–8", 3], ["Níveis 9–12", 4], ["Níveis 13–16", 5], ["Níveis 17–20", 6]], notas: [`Você está no nível ${C.nivel}: ${sl(R.prof(C.nivel))}.`], soLista: true } }),
    cd: () => ({ t: "CD das suas magias", o: "CD = Classe de Dificuldade. Quando uma magia ou habilidade sua pede um teste de resistência ao inimigo, ele rola d20 + bônus e precisa alcançar este número para resistir.", conta: R.cdPartes(C), uso: "Vale para Comando, Expulsar o Profano, Abjurar Inimigo, Fúria da Natureza etc." }),
    ataques: () => ({ t: "Ataques por ação", o: C.nivel >= 5 ? "Ataque Extra (nível 5): ao usar a ação Atacar, você faz 2 ataques. Pode se mover entre eles e mirar alvos diferentes." : "Ao usar a ação Atacar, você faz 1 ataque. No nível 5 (Ataque Extra) passa a fazer 2." }),
    aura: () => {
      const a = R.aura(C);
      return { t: "Aura de Proteção", o: `Você e aliados a até ${a ? a.alcance : 3} m somam seu modificador de Carisma (mínimo +1) em TODOS os testes de resistência. Só funciona enquanto você estiver consciente.`, conta: a ? { total: a.bonus, partes: [["Modificador de Carisma (mínimo +1)", a.bonus]], notas: [`Alcance: ${a.alcance} m${C.nivel < 18 ? " (vira 9 m no nível 18)" : ""}.`] } : null, uso: "Fique perto dos aliados: 3 m = 2 quadrados do mapa." };
    },
    attr: (a) => {
      const at = a as Attr, v = C.atr[at], m = R.mod(v);
      return { t: R.nomeAttr(at), o: D.attrDesc[at], conta: { total: m, partes: [["Seu valor de " + R.nomeAttr(at), v + ""], ["Menos 10", -10], ["Dividido por 2, arredondando para baixo", `(${v} − 10) ÷ 2`]], notas: ["O número que você soma nas rolagens é o MODIFICADOR (o resultado da conta), não o valor."] } };
    },
    salva: (a) => ({ t: "Teste de resistência de " + R.nomeAttr(a), o: "Quando algo tenta afetar você (veneno, magia, armadilha), o Mestre pede um teste de resistência. Você rola d20 + este bônus e precisa alcançar a CD do efeito.", conta: R.salvaPartes(C, a as Attr) }),
    per: (id) => {
      const p = D.pericias.find((x) => x[0] === id)!;
      return { t: p[1], o: ((D.periciaDesc as Record<string, string>)[id] || "Teste de habilidade usando " + R.nomeAttr(p[2]) + ".") + " O Mestre pede o teste; você rola d20 + este bônus contra uma dificuldade (CD).", conta: R.periciaPartes(C, id) };
    },
    passiva: () => ({ t: "Percepção passiva", o: "Sua atenção \"sem rolar dado\". O Mestre compara com a Furtividade de quem tenta se esconder de você.", conta: { total: R.passiva(C, "percepcao"), partes: [["Base fixa", 10], ["Seu bônus de Percepção", R.periciaBonus(C, "percepcao")]], notas: [] } }),
    atq: (id) => {
      const it = item(id), c = R.ataquePartes(C, it, { mag: ui.mag }), md = R.modoAtaque(C, it, 0, { voto: C.voto && ui.alvo.voto });
      return { t: "Bônus de ataque" + (it ? " — " + it.nome : " — desarmado"), o: "Para atacar: role 1d20 e some este bônus. Se o total for IGUAL OU MAIOR que a CA do alvo, você acerta. Tirou 20 natural: acerta sempre e é crítico. Tirou 1 natural: erra sempre.", conta: { ...c, notas: [...c.notas, ...(md.vant.length ? ["Vantagem agora por: " + md.vant.join(", ")] : []), ...(md.desv.length ? ["Desvantagem agora por: " + md.desv.join(", ")] : [])] } };
    },
    dano: (id) => {
      const it = item(id), dp = R.danoPartes(C, it, { mag: ui.mag, marcado: ui.alvo.marcado });
      return { t: "Dano" + (it ? " — " + it.nome : " — desarmado"), o: "Se acertou, role os dados de dano e some os valores fixos. Num crítico, você rola o DOBRO de dados (os valores fixos não dobram).", conta: { total: "", partes: [...dp.dados.map((d): [string, string] => [d.rot + " (" + d.tipo + ")", d.dado]), ...dp.fixos], notas: dp.notas, soLista: true } };
    },
    smite: () => ({ t: "Destruição Divina", o: "Depois de ACERTAR um ataque corpo a corpo com arma, você pode gastar um espaço de magia para causar dano radiante extra. Não gasta ação e não é uma magia. Uma vez por acerto.", conta: R.smitePartes(ui.smiteSlot || 1, ui.mau), uso: "Melhor momento: em acertos críticos (os dados dobram) e contra corruptores e mortos-vivos." }),
    prep: () => ({ t: "Magias preparadas", o: "Você conhece toda a lista de magias de paladino, mas só pode usar as que PREPAROU. Você escolhe a lista depois de cada descanso longo (1 minuto de oração por nível de cada magia).", conta: R.prepPartes(C), uso: "Magias do juramento ficam sempre preparadas e não contam no limite." }),
    espacos: () => ({ t: "Espaços de magia", o: "São a \"munição\" das suas magias. Conjurar uma magia gasta um espaço do nível dela OU MAIOR (num nível maior, algumas ficam mais fortes). A Destruição Divina também gasta espaços. Todos voltam no descanso longo.", conta: { total: "", partes: R.espacosMax(C).map((m, i): [string, string] => [`Espaços de ${i + 1}° nível`, `${m - (C.espacosUsados[i] ?? 0)} livres de ${m}`]), notas: [], soLista: true } }),
    poco: () => ({ t: "Cura pelas Mãos", o: "Um \"poço\" de pontos de cura. Com uma ação, você toca uma criatura e cura quantos pontos quiser do poço. Gastar 5 pontos remove uma doença ou neutraliza um veneno. Não funciona em mortos-vivos nem constructos.", conta: { total: R.poco(C), partes: [["Nível de paladino × 5", `${C.nivel} × 5`]], notas: [`Restam ${R.poco(C) - (C.usos.cura ?? 0)} pontos. O poço enche no descanso longo.`] }, unid: " pontos" }),
    sentido: () => ({ t: "Sentido Divino", o: "Com uma ação, até o fim do seu próximo turno, você sente onde estão celestiais, corruptores e mortos-vivos a até 18 m (sem cobertura total), e lugares consagrados ou profanados. Sabe o tipo, não a identidade.", conta: { total: R.usosMax(C, "sentido"), partes: [["Base", 1], ["Modificador de Carisma", R.m(C, "car")]], notas: ["Usos voltam no descanso longo."] }, unid: " usos" }),
    canalizar: () => ({ t: "Canalizar Divindade", o: "Poder especial do seu juramento. Você tem 1 uso e escolhe UMA das opções do juramento. O uso volta em qualquer descanso (curto ou longo). Efeitos com teste de resistência usam a CD das suas magias (" + R.cd(C) + ")." }),
    toque: () => ({ t: "Toque Purificador", o: "Com uma ação, encerra uma magia sobre você ou sobre uma criatura voluntária que tocar.", conta: { total: R.usosMax(C, "toque"), partes: [["Modificador de Carisma (mínimo 1)", R.usosMax(C, "toque")]], notas: ["Volta no descanso longo."] }, unid: " usos" }),
    conc: () => ({ t: "Concentração", o: "Algumas magias só duram enquanto você mantém o foco. Você só consegue se concentrar em UMA magia por vez: conjurar outra de concentração encerra a anterior. Ficar inconsciente ou incapacitado também encerra.", conta: ui.ultDano ? R.cdConcPartes(ui.ultDano) : null, uso: "Ao sofrer dano, faça um teste de resistência de Constituição: CD 10 ou metade do dano (o que for maior). Falhou: a magia acaba." }),
    morte: () => ({ t: "Testes contra a morte", o: "Com 0 PV, no início de cada turno seu, role 1d20 (sem bônus). 10 ou mais = sucesso; 9 ou menos = falha. 3 sucessos: você fica estável (inconsciente, sem morrer). 3 falhas: você morre. 20 natural: volta com 1 PV. 1 natural: conta 2 falhas. Sofrer dano a 0 PV = 1 falha (2 se for crítico).", uso: "Qualquer cura faz você acordar e zera os testes. Um aliado pode estabilizar você com Medicina (CD 10)." }),
    acao: () => ({ t: "Ação", o: "A coisa principal do seu turno: atacar, conjurar uma magia, usar Cura pelas Mãos, Disparada, Esquivar etc. Você tem UMA por turno." }),
    bonus: () => ({ t: "Ação bônus", o: 'Uma ação rápida extra, mas SÓ se uma magia, talento ou habilidade disser que algo é feito "com uma ação bônus". Uma por turno. O paladino ganha ações bônus por magias (Escudo da Fé, Destruições…) e talentos.', uso: "Regra das magias: se você conjurar uma magia com ação bônus, não pode conjurar outra magia nesse turno (só truques, que o paladino não tem)." }),
    reacao: () => ({ t: "Reação", o: "Algo que você faz em resposta a um gatilho, mesmo fora do seu turno. Uma por rodada: ela volta no início do seu próximo turno. A mais comum é o ataque de oportunidade." }),
    mov: () => ({ t: "Movimento no turno", o: "Você pode andar até o seu deslocamento por turno, dividindo antes e depois da ação (e entre ataques). Marque aqui o que já andou.", conta: R.deslocPartes(C), unid: " m", uso: "Terreno difícil: cada 1,5 m custa 3 m. Caído: só rasteja (custa o dobro). Levantar: metade do deslocamento." }),
    objeto: () => ({ t: "Interação com objeto", o: "Uma vez por turno, de graça, você pode interagir com um objeto: sacar ou guardar uma arma, abrir uma porta, pegar algo do chão. Uma segunda interação exige a ação Usar um Objeto." }),
    vant: () => ({ t: "Vantagem e desvantagem", o: "Vantagem: role 2d20 e fique com o MAIOR. Desvantagem: role 2d20 e fique com o MENOR. Várias fontes não se somam. Se tiver vantagem E desvantagem ao mesmo tempo, elas se anulam e você rola normal." }),
    crit: () => ({ t: "Acerto crítico", o: "Tirar 20 natural no d20 de ataque: acerta sempre, e TODOS os dados de dano do ataque são rolados em dobro (inclusive Destruição Divina e magias de Destruição). Os valores fixos (como Força) não dobram." }),
    combate: () => ({ t: "Modo combate", o: "No combate, o tempo anda em rodadas (6 segundos). Ligando este modo, o app controla as regras do turno: 1 ação, 1 ação bônus, movimento e 1 reação; quantos ataques você ainda tem; a regra de magias com ação bônus; a duração das magias de 1 minuto (10 rodadas).", uso: 'Toque em "Próximo turno" quando chegar a sua vez de novo. Fora do combate, nada disso é limitado.' }),
    cond: (n) => ({ t: "Condição: " + n, o: (D.condicoes.find((x) => x[0] === n) || ["", ""])[1] }),
    exaustao: () => ({ t: "Exaustão", o: "Cansaço extremo, em 6 níveis que se acumulam: 1 desvantagem em testes de habilidade · 2 deslocamento pela metade · 3 desvantagem em ataques e testes de resistência · 4 PV máximo pela metade · 5 deslocamento 0 · 6 morte. O descanso longo (com comida e água) tira 1 nível." }),
    xp: () => ({ t: "Experiência (XP)", o: "Pontos ganhos ao vencer desafios. Ao alcançar o valor da tabela, você sobe de nível. Alguns Mestres não usam XP e dizem quando o grupo sobe (marcos).", conta: { total: "", partes: D.xp.slice(1).map((x, i): [string, string] => [`Nível ${i + 2}`, x + " XP"]), notas: [], soLista: true } }),
    pvnivel: () => ({ t: "PV ao subir de nível", o: `A cada nível, você ganha 1d10 (ou o valor fixo 6, a média arredondada para cima) + seu modificador de Constituição (${sl(R.m(C, "con"))}). Se a Constituição subir, os PV de todos os níveis anteriores sobem junto.` }),
    asi: () => ({ t: "Aumento no valor de habilidade", o: "Nos níveis 4, 8, 12, 16 e 19 você escolhe: +2 em um atributo, +1 em dois atributos, OU um talento (se a mesa usar a regra opcional de talentos). Nenhum atributo passa de 20." }),
    magia: (i) => {
      const m = M[+i]!;
      const tempo = ({ "ação": "Gasta sua AÇÃO do turno.", "ação bônus": "Gasta sua AÇÃO BÔNUS. Regra: nesse turno você não pode conjurar outra magia." } as Record<string, string>)[m.t] || `Leva ${m.tempo}: não dá para usar no meio do combate.`;
      return {
        t: m.n, o: m.s, conta: {
          total: "", soLista: true, notas: [], partes: [
            ["Nível da magia", `${m.l}° — gasta um espaço de ${m.l}° nível ou maior`],
            ["Tempo de conjuração", tempo], ["Alcance", m.a + (m.a === "Toque" ? " — precisa tocar o alvo" : m.a.startsWith("Pessoal") ? " — sai de você" : "")],
            ["Duração", m.d + (m.c ? " — CONCENTRAÇÃO: só uma por vez; dano pede teste de Constituição" : "")],
          ],
        }, uso: m.smite ? "Magia de Destruição: conjure, depois ataque. O efeito acontece no PRÓXIMO acerto" + (m.smite.alvo === "corpo" ? " corpo a corpo" : " com arma") + "." : m.porAcerto ? "Enquanto você se concentrar, soma " + m.porAcerto.dado + " em cada acerto com arma" + (m.porAcerto.soAlvo ? " contra o alvo marcado" : "") + "." : "",
      };
    },
    estilo: (e) => ({ t: D.estilos[e]!.nome, o: D.estilos[e]!.desc, uso: "Boa escolha se: " + D.estilos[e]!.quando }),
    armaSag: () => ({ t: "Arma Sagrada", o: "Canalizar Divindade da Devoção (ação): por 1 minuto (10 rodadas), soma seu Carisma nas jogadas de ataque com a arma (mínimo +1); a arma brilha e vira mágica.", conta: { total: Math.max(1, R.m(C, "car")), partes: [["Modificador de Carisma (mínimo +1)", Math.max(1, R.m(C, "car"))]], notas: [] } }),
    voto: () => ({ t: "Voto de Inimizade", o: "Canalizar Divindade da Vingança (ação bônus): escolha uma criatura a até 3 m. Por 1 minuto, você tem VANTAGEM nas jogadas de ataque contra ela.", uso: 'Marque "Alvo do Voto" quando atacar essa criatura.' }),
    feat: (id) => {
      const f = todasFeats().find((x) => x.id === id);
      return { t: f ? f.nome.replace("Canalizar: ", "Canalizar Divindade: ") : id, o: f?.desc ?? "", uso: f ? `Você ganha no nível ${f.nv}.` : "" };
    },
    tal: (id) => {
      const t = D.talentos.find((x) => x.id === id);
      return { t: "Talento: " + (t?.nome ?? id), o: t?.desc ?? "", uso: t?.pre ? "Pré-requisito: " + R.preTexto(t) + "." : "" };
    },
    raca: (id) => {
      const r = D.racas.find((x) => x.id === id);
      return { t: r?.nome ?? id, o: r ? r.tracos.join(". ") + "." : "", uso: r ? `Deslocamento ${r.vel} m.` : "" };
    },
    ant: (id) => {
      const a = D.antecedentes.find((x) => x.id === id);
      return { t: "Antecedente: " + (a?.nome.replace(" (recomendado)", "") ?? id), o: a ? `${a.car}: ${a.cd}` : "", uso: a ? "Perícias: " + a.per.map((p) => D.pericias.find((x) => x[0] === p)?.[1] ?? p).join(" e ") + "." : "" };
    },
    jur: (id) => {
      const j = D.juramentos[id];
      return { t: j?.nome ?? id, o: j?.resumo ?? "", uso: j ? "Dogmas: " + j.dogmas.join("; ") + "." : "" };
    },
    insp: () => ({ t: "Inspiração", o: "O Mestre dá Inspiração quando você interpreta bem o seu personagem (seus ideais, vínculos e defeitos). Você tem ou não tem: não acumula.", uso: "Gaste para ter vantagem num ataque, teste de resistência ou teste de habilidade. Também pode dar a sua a outro jogador." }),
    profs: () => ({ t: "Proficiências", o: "O que você sabe usar sem penalidade. O paladino usa todas as armaduras, escudos e todas as armas (simples e marciais), por isso soma a proficiência nos ataques com qualquer arma." }),
    idiomas: () => ({ t: "Idiomas", o: "Línguas que você fala, lê e escreve. Vêm da raça e do antecedente. Os marcados \"à escolha\" você combina com o Mestre (Anão, Élfico, Gigante, Gnômico, Goblin, Halfling, Orc; ou exóticos como Dracônico, Celestial e Infernal)." }),
    condicoes: () => ({ t: "Condições", o: "Estados que mudam o que você pode fazer: caído, amedrontado, agarrado, envenenado… Duram até o efeito acabar ou o Mestre dizer. Toque numa condição marcada para ver a regra dela." }),
    defesas: () => ({ t: "Defesas", o: "Resistência: você sofre metade do dano daquele tipo. Imunidade: não sofre o efeito. Vantagem contra um efeito: rola 2d20 no teste de resistência e fica com o maior." }),
    visao: () => ({ t: "Visão no escuro", o: "Até 18 m, você enxerga na penumbra como se fosse luz plena, e no escuro como se fosse penumbra (só em tons de cinza, sem cores)." }),
    acaoc: (id) => {
      const [t, o] = ACOES_COMUNS[id] ?? [id, ""];
      return { t, o };
    },
  };

  const f = X[k];
  if (!f) return null;
  return { fonte: fonteDe(k, arg), ...f(arg) };
}

/** Chaves de explicação que não precisam de argumento (usadas na aba Ajuda). */
export const CHAVES_SIMPLES = Object.freeze([
  "pv", "ca", "ini", "desloc", "prof", "cd", "ataques", "aura", "prep", "espacos", "smite", "poco", "sentido", "canalizar", "conc", "morte",
  "acao", "bonus", "reacao", "mov", "objeto", "vant", "crit", "combate", "exaustao", "xp", "asi",
]);
