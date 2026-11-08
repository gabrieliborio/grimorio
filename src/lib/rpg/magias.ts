// Magias do Paladino (lista de paladino + magias de juramento), LDJ 2014.
// f: P = lista de paladino | D = só Devoção | A = só Anciões | V = só Vingança (as de juramento ficam sempre preparadas)
// tag: suporte | dano | cura | controle | defesa | utilidade | smite   rec: 1 = boa escolha para iniciantes
export interface Smite { dado: string; tipo: string; esc?: string; alvo: 'corpo' | 'arma'; efeito?: string }
export interface PorAcerto { dado: string; tipo: string; soAlvo?: boolean }
export interface Magia {
  n: string; l: number; t: string; c: boolean; a: string; d: string; f: string; tag: string; rec: boolean; s: string;
  tempo: string; smite?: Smite; porAcerto?: PorAcerto;
}
export const M: Magia[] = [];
const S = (n: string, l: number, t: string, c: number, a: string, d: string, f: string, tag: string, rec: number, s: string) =>
  M.push({ n, l, t, c: !!c, a, d, f, tag, rec: !!rec, s, tempo: t });

// ---- 1° nível ----
S('Auxílio Divino', 1, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'dano', 0, 'Seus ataques com arma causam +1d4 radiante extra em cada acerto.');
S('Bênção', 1, 'ação', 1, '9 m', '1 min', 'P', 'suporte', 1, 'Até 3 criaturas somam +1d4 nos ataques e testes de resistência. +1 criatura por nível do espaço acima do 1°. Ótima para começar a luta.');
S('Comando', 1, 'ação', 0, '18 m', '1 rodada', 'P', 'controle', 1, 'Diga uma palavra (Largue, Fuja, Deite-se, Parado, Aproxime-se). O alvo faz TR de Sabedoria ou obedece no próximo turno. Não afeta mortos-vivos.');
S('Curar Ferimentos', 1, 'ação', 0, 'Toque', 'Instantânea', 'P', 'cura', 1, 'Cura 1d8 + Carisma (+1d8 por nível do espaço acima do 1°). Não funciona em mortos-vivos e constructos.');
S('Destruição Colérica', 1, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto corpo a corpo: +1d6 psíquico e o alvo faz TR de Sabedoria ou fica amedrontado.');
S('Destruição Lancinante', 1, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto corpo a corpo: +1d6 fogo e o alvo queima (1d6 por turno até passar em TR de Constituição).');
S('Destruição Trovejante', 1, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 1, 'Próximo acerto corpo a corpo: +2d6 trovejante; TR de Força ou o alvo é empurrado 3 m e cai no chão (aliados atacam com vantagem).');
S('Detectar o Bem e Mal', 1, 'ação', 1, 'Pessoal', '10 min', 'P', 'utilidade', 0, 'Sente aberrações, celestiais, corruptores, elementais, fadas e mortos-vivos a 9 m, e locais consagrados ou profanados.');
S('Detectar Magia', 1, 'ação', 1, 'Pessoal', '10 min', 'P', 'utilidade', 0, 'Sente magia a 9 m e vê a aura em criaturas e objetos mágicos. (Você não conjura como ritual: gasta espaço.)');
S('Detectar Veneno e Doença', 1, 'ação', 1, 'Pessoal', '10 min', 'P', 'utilidade', 0, 'Localiza e identifica venenos e doenças a 9 m.');
S('Duelo Compelido', 1, 'ação bônus', 1, '9 m', '1 min', 'P', 'controle', 0, 'TR de Sabedoria: o alvo tem desvantagem contra outros além de você e precisa de TR para se afastar mais de 9 m. Termina se você atacar outro.');
S('Escudo da Fé', 1, 'ação bônus', 1, '18 m', '10 min', 'P', 'defesa', 1, '+2 na CA de uma criatura à sua escolha (pode ser você).');
S('Heroísmo', 1, 'ação', 1, 'Toque', '1 min', 'P', 'suporte', 0, 'O alvo fica imune a medo e ganha PV temporários (= seu Carisma) no início de cada turno dele.');
S('Proteção contra o Bem e Mal', 1, 'ação', 1, 'Toque', '10 min', 'P', 'defesa', 0, 'Contra aberrações, celestiais, corruptores, elementais, fadas e mortos-vivos: eles atacam o alvo com desvantagem e não podem enfeitiçá-lo, amedrontá-lo ou possuí-lo.');
S('Purificar Alimentos', 1, 'ação', 0, '3 m', 'Instantânea', 'P', 'utilidade', 0, 'Purifica comida e bebida não mágicas (livra de veneno e doença).');

// ---- 2° nível ----
S('Ajuda', 2, 'ação', 0, '9 m', '8 horas', 'P', 'suporte', 1, 'Até 3 criaturas ganham +5 PV máximos e atuais por 8 horas. Sem concentração! Conjure de manhã no grupo.');
S('Arma Mágica', 2, 'ação bônus', 1, 'Toque', '1 hora', 'P', 'suporte', 0, 'Uma arma não mágica vira mágica com +1 em ataque e dano (+2 com espaço de 4°).');
S('Convocar Montaria', 2, '10 minutos', 0, '9 m', 'Instantânea (a montaria fica)', 'P', 'utilidade', 1, 'Chama um espírito-montaria leal (cavalo de guerra, pônei etc.). Demora 10 minutos para conjurar. Fica com você; se morrer, conjure de novo.');
S('Localizar Objeto', 2, 'ação', 1, 'Pessoal', '10 min', 'P', 'utilidade', 0, 'Sente a direção de um objeto conhecido a até 300 m.');
S('Marca da Punição', 2, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto com arma: +2d6 radiante; revela o alvo se estiver invisível e ele não pode ficar invisível.');
S('Proteção contra Veneno', 2, 'ação', 0, 'Toque', '1 hora', 'P', 'defesa', 0, 'Neutraliza um veneno; por 1 hora, vantagem contra envenenamento e resistência a dano de veneno.');
S('Restauração Menor', 2, 'ação', 0, 'Toque', 'Instantânea', 'P', 'cura', 1, 'Remove uma doença ou uma condição: cego, surdo, paralisado ou envenenado.');
S('Zona da Verdade', 2, 'ação', 0, '18 m', '10 min', 'P', 'utilidade', 0, 'Área de 4,5 m: quem falhar no TR de Carisma não consegue mentir ali. Você sabe quem passou ou falhou.');

// ---- 3° nível ----
S('Arma Elemental', 3, 'ação', 1, 'Toque', '1 hora', 'P', 'suporte', 0, 'Arma ganha +1 no ataque e +1d4 de dano de um elemento à sua escolha.');
S('Aura de Vitalidade', 3, 'ação', 1, 'Pessoal (9 m)', '1 min', 'P', 'cura', 1, 'Aura de 9 m: a cada turno, use uma AÇÃO BÔNUS para curar 2d6 PV em alguém dentro dela.');
S('Círculo Mágico', 3, 'minuto', 0, '3 m', '1 hora', 'P', 'defesa', 0, 'Cilindro que barra (ou prende) celestiais, corruptores, elementais, fadas ou mortos-vivos. Precisa de 100 po de água benta ou pó de prata.');
S('Criar Alimentos', 3, 'ação', 0, '9 m', 'Instantânea', 'P', 'utilidade', 0, 'Cria comida e água para 15 pessoas por um dia.');
S('Destruição Cegante', 3, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto com arma: +3d8 radiante e TR de Constituição ou o alvo fica cego.');
S('Dissipar Magia', 3, 'ação', 0, '36 m', 'Instantânea', 'P', 'utilidade', 1, 'Termina uma magia de até 3° nível em um alvo, objeto ou efeito. Níveis maiores: teste de Carisma.');
S('Luz do Dia', 3, 'ação', 0, '18 m', '1 hora', 'P', 'utilidade', 0, 'Esfera de luz plena de 18 m. Dissipa escuridão mágica de 3° ou menos.');
S('Manto do Cruzado', 3, 'ação', 1, 'Pessoal (9 m)', '1 min', 'P', 'suporte', 1, 'Aura de 9 m: você e aliados causam +1d4 radiante em cada acerto com arma. Ótima em grupos de combate.');
S('Remover Maldição', 3, 'ação', 0, 'Toque', 'Instantânea', 'P', 'cura', 0, 'Termina todas as maldições em uma criatura ou objeto.');
S('Revivificar', 3, 'ação', 0, 'Toque', 'Instantânea', 'P', 'cura', 1, 'Traz de volta quem morreu há no máximo 1 minuto, com 1 PV. Precisa de um diamante de 300 po. TENHA UM SEMPRE!');

// ---- 4° nível ----
S('Aura de Pureza', 4, 'ação', 1, 'Pessoal (9 m)', '10 min', 'P', 'defesa', 1, 'Aura de 9 m: aliados ficam imunes a doenças, resistem a veneno e têm vantagem contra medo, enfeitiçar, paralisia, atordoamento, cegueira, surdez e veneno.');
S('Aura de Vida', 4, 'ação', 1, 'Pessoal (9 m)', '10 min', 'P', 'defesa', 0, 'Aura de 9 m: resistência a necrótico, PV máximos não caem, e aliados a 0 PV recuperam 1 PV no início do turno.');
S('Banimento', 4, 'ação', 1, '9 m', '1 min', 'P', 'controle', 1, 'TR de Carisma ou o alvo é banido (semiplano ou plano natal). Remove um inimigo forte da luta.');
S('Destruição Estonteante', 4, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto corpo a corpo: +4d6 psíquico e TR de Sabedoria ou desvantagem em ataques/testes e sem reações.');
S('Localizar Criatura', 4, 'ação', 1, 'Pessoal', '1 hora', 'P', 'utilidade', 0, 'Sente a direção de uma criatura conhecida a até 300 m.');
S('Proteção contra a Morte', 4, 'ação', 0, 'Toque', '8 horas', 'P', 'defesa', 1, 'A primeira vez que o alvo cair a 0 PV, ele fica com 1 PV; também bloqueia morte instantânea. Sem concentração.');

// ---- 5° nível ----
S('Círculo de Poder', 5, 'ação', 1, 'Pessoal (9 m)', '10 min', 'P', 'defesa', 1, 'Aura de 9 m: aliados têm vantagem em TR contra magias e, se passarem num TR de "metade do dano", não levam dano nenhum.');
S('Destruição Banidora', 5, 'ação bônus', 1, 'Pessoal', '1 min', 'P', 'smite', 0, 'Próximo acerto com arma: +5d6 de energia; se o alvo ficar com 50 PV ou menos, é banido.');
S('Dissipar o Bem e Mal', 5, 'ação', 1, 'Pessoal', '1 min', 'P', 'defesa', 0, 'Extraplanares e mortos-vivos atacam você com desvantagem. Pode ser encerrada para libertar um aliado de encanto ou medo, ou mandar uma criatura embora.');
S('Missão', 5, 'minuto', 0, '18 m', '30 dias', 'P', 'controle', 0, 'Impõe uma ordem mágica a uma criatura (TR de Sabedoria). Se desobedecer, sofre 5d6 psíquico (1×/dia).');
S('Onda Destrutiva', 5, 'ação', 0, 'Pessoal (9 m)', 'Instantânea', 'P', 'dano', 1, 'Você escolhe quem atinge, a 9 m: TR de Constituição, 5d6 trovejante + 5d6 radiante/necrótico e cai no chão (metade no sucesso, sem cair).');
S('Reviver os Mortos', 5, 'hora', 0, 'Toque', 'Instantânea', 'P', 'cura', 0, 'Traz de volta quem morreu há até 10 dias, com 1 PV e penalidade de -4 (diminui por descanso). Diamante de 500 po.');

// ---- Só de juramento: Devoção ----
S('Santuário', 1, 'ação bônus', 0, '9 m', '1 min', 'D', 'defesa', 1, 'Quem tentar atacar o alvo protegido faz TR de Sabedoria ou escolhe outro alvo. Termina se o protegido atacar.');
S('Sinal de Esperança', 3, 'ação', 1, '9 m', '1 min', 'D', 'cura', 0, 'Criaturas à escolha têm vantagem em TR de Sabedoria e contra a morte, e suas curas recuperam o máximo possível.');
S('Movimentação Livre', 4, 'ação', 0, 'Toque', '1 hora', 'D', 'utilidade', 0, 'O alvo ignora terreno difícil e não pode ser paralisado ou impedido por magia; escapa de algemas e agarrões.');
S('Guardião da Fé', 4, 'ação', 0, '9 m', '8 horas', 'D', 'defesa', 0, 'Guardião espectral que causa 20 radiante (TR de Destreza) a inimigos que se aproximam, até 60 de dano no total. Sem concentração.');
S('Comunhão', 5, 'minuto', 0, 'Pessoal', '1 min', 'D', 'utilidade', 0, 'Faz até 3 perguntas de sim/não à sua divindade (ritual no livro, mas o paladino conjura gastando espaço).');
S('Coluna de Chamas', 5, 'ação', 0, '18 m', 'Instantânea', 'D', 'dano', 0, 'Coluna de fogo divino (3 m de raio): TR de Destreza, 4d6 fogo + 4d6 radiante (metade no sucesso).');

// ---- Só de juramento: Anciões ----
S('Golpe Constritor', 1, 'ação bônus', 1, 'Pessoal', '1 min', 'A', 'smite', 0, 'Próximo acerto com arma: vinhas prendem o alvo (TR de Força); 1d6 perfurante por turno enquanto preso.');
S('Falar com Animais', 1, 'ação', 0, 'Pessoal', '10 min', 'A', 'utilidade', 0, 'Entende e fala com animais por 10 minutos.');
S('Raio Lunar', 2, 'ação', 1, '36 m', '1 min', 'A', 'dano', 0, 'Coluna de luz: 2d10 radiante (TR de Constituição) a quem entra ou começa o turno nela. Você pode movê-la com uma ação.');
S('Passo Nebuloso', 2, 'ação bônus', 0, 'Pessoal', 'Instantânea', 'AV', 'utilidade', 1, 'Teletransporte de até 9 m para um espaço que você veja. Ótimo para chegar ao inimigo ou sair de uma enrascada.');
S('Ampliar Plantas', 3, 'ação', 0, '45 m', 'Instantânea', 'A', 'controle', 0, 'Plantas em raio de 30 m ficam espessas: cada 1,5 m custa 6 m de movimento. Controle de área enorme.');
S('Proteção contra Energia', 3, 'ação', 1, 'Toque', '1 hora', 'AV', 'defesa', 0, 'Resistência a um tipo de dano: ácido, elétrico, fogo, frio ou trovejante.');
S('Tempestade de Gelo', 4, 'ação', 0, '90 m', 'Instantânea', 'A', 'dano', 0, 'Cilindro de 6 m: 2d8 concussão + 4d6 frio (TR de Destreza, metade no sucesso). Terreno difícil depois.');
S('Pele de Pedra', 4, 'ação', 1, 'Toque', '1 hora', 'A', 'defesa', 0, 'Resistência a dano físico não mágico. Pó de diamante de 100 po.');
S('Comunhão com a Natureza', 5, 'minuto', 0, 'Pessoal', 'Instantânea', 'A', 'utilidade', 0, 'Você aprende até 3 fatos sobre o território ao redor (ao ar livre).');
S('Caminhar em Árvores', 5, 'ação', 1, 'Pessoal', '1 min', 'A', 'utilidade', 0, 'Entra em uma árvore e sai de outra do mesmo tipo a até 150 m.');

// ---- Só de juramento: Vingança ----
S('Perdição', 1, 'ação', 1, '9 m', '1 min', 'V', 'controle', 0, 'Até 3 inimigos fazem TR de Carisma ou subtraem 1d4 de ataques e TR.');
S('Marca do Caçador', 1, 'ação bônus', 1, '27 m', '1 hora', 'V', 'dano', 1, 'Marca uma presa: +1d6 de dano em cada acerto com arma. Se ela cair, você marca outra com ação bônus.');
S('Imobilizar Pessoa', 2, 'ação', 1, '18 m', '1 min', 'V', 'controle', 1, 'Humanoide faz TR de Sabedoria ou fica paralisado. Acertos corpo a corpo contra paralisado são CRÍTICOS (dobra a Destruição!).');
S('Velocidade', 3, 'ação', 1, '18 m', '1 min', 'V', 'suporte', 0, 'Um aliado dobra o deslocamento, +2 CA, vantagem em TR de Des e ganha uma ação extra limitada. Ao acabar, fica atordoado por 1 turno.');
S('Porta Dimensional', 4, 'ação', 0, '150 m', 'Instantânea', 'V', 'utilidade', 0, 'Teletransporta você (e 1 aliado adjacente) até 150 m.');
S('Imobilizar Monstro', 5, 'ação', 1, '27 m', '1 min', 'V', 'controle', 0, 'Como Imobilizar Pessoa, mas em qualquer criatura (exceto morto-vivo).');
S('Vidência', 5, '10 minutos', 1, 'Pessoal', '10 min', 'V', 'utilidade', 0, 'Espiona uma criatura à distância. Foco de 1.000 po.');

// Dano extra ligado ao acerto. smite: vale no PRÓXIMO acerto (alvo 'corpo' = só corpo a corpo; 'arma' = qualquer ataque com arma)
// esc = dados a mais por nível de espaço acima do nível da magia. porAcerto: soma em todo acerto enquanto você se concentra.
const EXTRA: Record<string, Pick<Magia, 'smite' | 'porAcerto'>> = {
  'Destruição Colérica': { smite: { dado: '1d6', tipo: 'psíquico', alvo: 'corpo' } },
  'Destruição Lancinante': { smite: { dado: '1d6', tipo: 'fogo', esc: '1d6', alvo: 'corpo' } },
  'Destruição Trovejante': { smite: { dado: '2d6', tipo: 'trovejante', alvo: 'corpo' } },
  'Marca da Punição': { smite: { dado: '2d6', tipo: 'radiante', esc: '1d6', alvo: 'arma' } },
  'Destruição Cegante': { smite: { dado: '3d8', tipo: 'radiante', alvo: 'arma' } },
  'Destruição Estonteante': { smite: { dado: '4d6', tipo: 'psíquico', alvo: 'corpo' } },
  'Destruição Banidora': { smite: { dado: '5d6', tipo: 'energia', alvo: 'arma' } },
  'Golpe Constritor': { smite: { dado: '', tipo: '', alvo: 'arma', efeito: 'o alvo faz TR de Força ou fica impedido pelas vinhas (1d6 perfurante por turno, +1d6 por nível acima do 1°).' } },
  'Auxílio Divino': { porAcerto: { dado: '1d4', tipo: 'radiante' } },
  'Manto do Cruzado': { porAcerto: { dado: '1d4', tipo: 'radiante' } },
  'Marca do Caçador': { porAcerto: { dado: '1d6', tipo: 'arma', soAlvo: true } },
};
M.forEach(m => Object.assign(m, EXTRA[m.n] || {}));

// tempos longos viram texto amigável
const TEMPO: Record<string, string> = { minuto: '1 minuto', hora: '1 hora' };
M.forEach(m => { m.tempo = TEMPO[m.t] || m.t; });
