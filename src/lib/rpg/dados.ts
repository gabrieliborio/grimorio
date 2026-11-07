// Dados de regras do Paladino (D&D 5e, Livro do Jogador 2014, tradução do LDJ.pdf).
// Textos em linguagem simples para iniciantes. Sem dependências.

export type Attr = 'for' | 'des' | 'con' | 'int' | 'sab' | 'car';
const attrs: [Attr, string][] = [['for', 'Força'], ['des', 'Destreza'], ['con', 'Constituição'], ['int', 'Inteligência'], ['sab', 'Sabedoria'], ['car', 'Carisma']];
const attrDesc: Record<Attr, string> = {
  for: 'Poder físico. Dano e acerto dos seus golpes corpo a corpo.',
  des: 'Agilidade. Iniciativa e testes de esquiva. Pouco usada com armadura pesada.',
  con: 'Vigor. Seus pontos de vida e manter a concentração.',
  int: 'Raciocínio e memória. O paladino quase não usa.',
  sab: 'Percepção e intuição. Seu teste de resistência (proficiente).',
  car: 'Presença e fé. Sua magia, suas auras e seus usos de habilidades.',
};

const pericias: [string, string, Attr][] = [
  ['acrobacia', 'Acrobacia', 'des'], ['adestrar', 'Adestrar Animais', 'sab'], ['arcanismo', 'Arcanismo', 'int'],
  ['atletismo', 'Atletismo', 'for'], ['atuacao', 'Atuação', 'car'], ['enganacao', 'Enganação', 'car'],
  ['furtividade', 'Furtividade', 'des'], ['historia', 'História', 'int'], ['intuicao', 'Intuição', 'sab'],
  ['intimidacao', 'Intimidação', 'car'], ['investigacao', 'Investigação', 'int'], ['medicina', 'Medicina', 'sab'],
  ['natureza', 'Natureza', 'int'], ['percepcao', 'Percepção', 'sab'], ['persuasao', 'Persuasão', 'car'],
  ['prestidigitacao', 'Prestidigitação', 'des'], ['religiao', 'Religião', 'int'], ['sobrevivencia', 'Sobrevivência', 'sab'],
];
const periciasClasse = ['atletismo', 'intuicao', 'intimidacao', 'medicina', 'persuasao', 'religiao'];
const periciaDesc = {
  atletismo: 'Escalar, nadar, saltar, agarrar e empurrar.', intuicao: 'Perceber mentiras e más intenções.',
  intimidacao: 'Assustar ou pressionar alguém.', medicina: 'Estabilizar um aliado a 0 PV (CD 10).',
  persuasao: 'Convencer e negociar.', religiao: 'Conhecimento sobre deuses, ritos e mortos-vivos.',
};

const xp = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
const espacos: Record<number, number[]> = { 1: [], 2: [2], 3: [3], 4: [3], 5: [4, 2], 6: [4, 2], 7: [4, 3], 8: [4, 3], 9: [4, 3, 2], 10: [4, 3, 2], 11: [4, 3, 3], 12: [4, 3, 3], 13: [4, 3, 3, 1], 14: [4, 3, 3, 1], 15: [4, 3, 3, 2], 16: [4, 3, 3, 2], 17: [4, 3, 3, 3, 1], 18: [4, 3, 3, 3, 1], 19: [4, 3, 3, 3, 2], 20: [4, 3, 3, 3, 2] };
const nivelASI = [4, 8, 12, 16, 19];

export interface Recurso { nome: string; max: number; rec: 'curto' | 'longo' }
export interface Raca {
  id: string; nome: string; bonus: Partial<Record<Attr, number>>; vel: number; pv?: number; livres?: number; excluiLivre?: Attr[];
  extraPer?: number; talento?: boolean; pequeno?: boolean; pericias?: string[]; rec?: Recurso[]; tracos: string[];
}
export interface Antecedente { id: string; nome: string; per: string[]; car: string; cd: string; itens: string[]; po: number }
export interface Feat { nv: number; id?: string; nome: string; tipo: string; desc: string; rec?: string; cd?: boolean }
export interface Juramento { nome: string; resumo: string; dogmas: string[]; magias: Record<number, string[]>; feats: Feat[] }
export interface Talento {
  id: string; nome: string; desc: string; pre?: Record<string, number>; asi?: Attr[]; ab?: boolean; re?: boolean; rec?: boolean; rec2?: Recurso;
}
export interface Arma {
  n: string; cat: string; c: number; dano: string; dt: string; acu?: number; leve?: number; arr?: number; vers?: string; duas?: number; pes?: number; alc?: number;
}
export interface Armadura { n: string; cat: string; ca: number; des: 'full' | 'max2' | 'none'; furt?: number; forca?: number }

// ---------- Raças ----------
// bonus = fixos; livres = quantos "+1" você distribui (valores diferentes); extraPer = perícias extras
// vel em metros; pv = PV extra por nível; rec = contadores prontos {nome,max,rec:'curto'|'longo'}
const racas: Raca[] = [
  { id: 'anao-colina', nome: 'Anão da Colina', bonus: { con: 2, sab: 1 }, vel: 7.5, pv: 1, tracos: ['Visão no escuro 18 m', 'Resiliência Anã: vantagem em TR contra veneno e resistência a dano de veneno', 'Tenacidade Anã: +1 PV por nível', 'Seu deslocamento não cai com armadura pesada'] },
  { id: 'anao-montanha', nome: 'Anão da Montanha', bonus: { con: 2, for: 2 }, vel: 7.5, tracos: ['Visão no escuro 18 m', 'Resiliência Anã: vantagem em TR contra veneno e resistência a dano de veneno', 'Seu deslocamento não cai com armadura pesada'] },
  { id: 'alto-elfo', nome: 'Alto Elfo', bonus: { des: 2, int: 1 }, vel: 9, pericias: ['percepcao'], tracos: ['Visão no escuro 18 m', 'Sentidos Aguçados: proficiência em Percepção', 'Ancestral Feérico: vantagem contra ser enfeitiçado; magia não o põe para dormir', 'Transe: 4 horas de meditação no lugar de dormir', 'Conhece 1 truque de mago'] },
  { id: 'elfo-floresta', nome: 'Elfo da Floresta', bonus: { des: 2, sab: 1 }, vel: 10.5, pericias: ['percepcao'], tracos: ['Visão no escuro 18 m', 'Sentidos Aguçados: proficiência em Percepção', 'Ancestral Feérico: vantagem contra ser enfeitiçado', 'Máscara da Natureza: pode se esconder em vegetação leve'] },
  { id: 'drow', nome: 'Elfo Negro (Drow)', bonus: { des: 2, car: 1 }, vel: 9, pericias: ['percepcao'], tracos: ['Visão no escuro superior 36 m', 'Sensibilidade à luz solar: desvantagem em ataques e Percepção sob luz do sol', 'Magia Drow: globos de luz, fogo das fadas (3°) e escuridão (5°)', 'Ancestral Feérico: vantagem contra ser enfeitiçado'] },
  { id: 'halfling-pes-leves', nome: 'Halfling Pés Leves', bonus: { des: 2, car: 1 }, vel: 7.5, pequeno: true, tracos: ['Pequeno: desvantagem com armas pesadas', 'Sortudo: rerrole 1 natural em ataque, teste ou TR', 'Bravura: vantagem contra medo', 'Agilidade Halfling: passa pelo espaço de criaturas maiores', 'Furtividade Natural: esconde-se atrás de criaturas maiores'] },
  { id: 'halfling-robusto', nome: 'Halfling Robusto', bonus: { des: 2, con: 1 }, vel: 7.5, pequeno: true, tracos: ['Pequeno: desvantagem com armas pesadas', 'Sortudo: rerrole 1 natural em ataque, teste ou TR', 'Bravura: vantagem contra medo', 'Resiliência dos Robustos: vantagem e resistência contra veneno'] },
  { id: 'humano', nome: 'Humano', bonus: { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 }, vel: 9, tracos: ['+1 em todos os atributos', 'Fala Comum e mais um idioma'] },
  { id: 'humano-var', nome: 'Humano Variante (com talento)', bonus: {}, livres: 2, extraPer: 1, talento: true, vel: 9, tracos: ['+1 em dois atributos à sua escolha', '1 perícia extra', '1 talento já no nível 1 (regra opcional)'] },
  { id: 'draconato', nome: 'Draconato', bonus: { for: 2, car: 1 }, vel: 9, rec: [{ nome: 'Sopro de dragão', max: 1, rec: 'curto' }], tracos: ['Ancestral Dracônico: define seu elemento e sopro', 'Arma de Sopro: ação, 2d6 em área (3d6 no 6°, 4d6 no 11°, 5d6 no 16°). CD = 8 + Con + prof', 'Resistência ao elemento do seu dragão'] },
  { id: 'gnomo-floresta', nome: 'Gnomo da Floresta', bonus: { int: 2, des: 1 }, vel: 7.5, pequeno: true, tracos: ['Pequeno: desvantagem com armas pesadas', 'Visão no escuro 18 m', 'Esperteza Gnômica: vantagem em TR de Int, Sab e Car contra magia', 'Ilusionista Nato: truque ilusão menor'] },
  { id: 'gnomo-rochas', nome: 'Gnomo das Rochas', bonus: { int: 2, con: 1 }, vel: 7.5, pequeno: true, tracos: ['Pequeno: desvantagem com armas pesadas', 'Visão no escuro 18 m', 'Esperteza Gnômica: vantagem em TR de Int, Sab e Car contra magia', 'Engenhoqueiro: cria pequenos mecanismos'] },
  { id: 'meio-elfo', nome: 'Meio-Elfo', bonus: { car: 2 }, livres: 2, excluiLivre: ['car'], extraPer: 2, vel: 9, tracos: ['Visão no escuro 18 m', 'Ancestral Feérico: vantagem contra ser enfeitiçado', '+1 em dois atributos à sua escolha', '2 perícias extras (Versatilidade em Perícia)'] },
  { id: 'meio-orc', nome: 'Meio-Orc', bonus: { for: 2, con: 1 }, vel: 9, pericias: ['intimidacao'], rec: [{ nome: 'Resistência Implacável', max: 1, rec: 'longo' }], tracos: ['Visão no escuro 18 m', 'Ameaçador: proficiência em Intimidação', 'Resistência Implacável: ao cair a 0 PV, fica com 1 PV (1×/descanso longo)', 'Ataques Selvagens: em crítico corpo a corpo, +1 dado de dano da arma'] },
  { id: 'tiefling', nome: 'Tiefling', bonus: { car: 2, int: 1 }, vel: 9, tracos: ['Visão no escuro 18 m', 'Resistência Infernal: resistência a dano de fogo', 'Legado Infernal: taumaturgia; repreensão infernal (3°); escuridão (5°)'] },
];

// ---------- Antecedentes ----------
const antecedentes: Antecedente[] = [
  { id: 'acolito', nome: 'Acólito', per: ['intuicao', 'religiao'], car: 'Abrigo dos Fiéis', cd: 'Templos da sua fé curam e ajudam você e seu grupo (sem custo de serviços).', itens: ['Símbolo sagrado', 'Livro de preces', '5 varetas de incenso', 'Vestimentas', 'Roupas comuns'], po: 15 },
  { id: 'artesao', nome: 'Artesão de Guilda', per: ['intuicao', 'persuasao'], car: 'Associados da Guilda', cd: 'A guilda dá hospedagem, comida e apoio.', itens: ['Ferramentas de artesão', 'Carta de apresentação da guilda', 'Roupas de viajante'], po: 15 },
  { id: 'artista', nome: 'Artista', per: ['acrobacia', 'atuacao'], car: 'Pela Demanda Popular', cd: 'Você sempre acha lugar para se apresentar e ganha hospedagem modesta.', itens: ['Instrumento musical', 'Presente de um admirador', 'Traje'], po: 15 },
  { id: 'charlatao', nome: 'Charlatão', per: ['enganacao', 'prestidigitacao'], car: 'Identidade Falsa', cd: 'Você tem uma identidade falsa completa e documentos forjados.', itens: ['Roupas finas', 'Kit de disfarce', 'Ferramentas de trapaça'], po: 15 },
  { id: 'criminoso', nome: 'Criminoso', per: ['enganacao', 'furtividade'], car: 'Contato Criminal', cd: 'Você tem um contato confiável na rede criminosa.', itens: ['Pé de cabra', 'Roupas escuras com capuz'], po: 15 },
  { id: 'eremita', nome: 'Eremita', per: ['medicina', 'religiao'], car: 'Descoberta', cd: 'Seu isolamento deu a você uma descoberta única, combinada com o Mestre.', itens: ['Estojo de pergaminho com notas', 'Cobertor de inverno', 'Roupas comuns', 'Kit de herbalismo'], po: 5 },
  { id: 'forasteiro', nome: 'Forasteiro', per: ['atletismo', 'sobrevivencia'], car: 'Andarilho', cd: 'Você lembra de mapas e acha comida e água para até 6 pessoas por dia.', itens: ['Bordão', 'Armadilha de caça', 'Fetiche de animal', 'Roupas de viajante'], po: 10 },
  { id: 'heroi', nome: 'Herói do Povo', per: ['adestrar', 'sobrevivencia'], car: 'Hospitalidade Rústica', cd: 'O povo comum esconde e abriga você.', itens: ['Ferramentas de artesão', 'Pá', 'Pote de ferro', 'Roupas comuns'], po: 10 },
  { id: 'marinheiro', nome: 'Marinheiro', per: ['atletismo', 'percepcao'], car: 'Passagem de Navio', cd: 'Você consegue passagem grátis em navios para você e seu grupo.', itens: ['Malagueta (clava)', 'Corda de seda 15 m', 'Amuleto da sorte', 'Roupas comuns'], po: 10 },
  { id: 'nobre', nome: 'Nobre (recomendado)', per: ['historia', 'persuasao'], car: 'Posição Privilegiada', cd: 'A alta sociedade recebe bem você; gente comum evita desagradá-lo.', itens: ['Roupas finas', 'Anel de sinete', 'Pergaminho de linhagem'], po: 25 },
  { id: 'orfao', nome: 'Órfão', per: ['furtividade', 'prestidigitacao'], car: 'Segredos da Cidade', cd: 'Você viaja pela cidade com o dobro da velocidade, por atalhos que só você conhece.', itens: ['Faca pequena', 'Mapa da cidade', 'Rato de estimação', 'Lembrança dos pais', 'Roupas comuns'], po: 10 },
  { id: 'sabio', nome: 'Sábio', per: ['arcanismo', 'historia'], car: 'Pesquisador', cd: 'Quando não sabe algo, você sabe onde e com quem descobrir.', itens: ['Vidro de tinta', 'Pena', 'Faca pequena', 'Carta de um colega falecido', 'Roupas comuns'], po: 10 },
  { id: 'soldado', nome: 'Soldado', per: ['atletismo', 'intimidacao'], car: 'Patente Militar', cd: 'Soldados da sua antiga organização respeitam sua patente.', itens: ['Insígnia de patente', 'Troféu de inimigo', 'Dados ou baralho', 'Roupas comuns'], po: 10 },
];

// ---------- Estilos de luta ----------
const estilos: Record<string, { nome: string; desc: string; quando: string }> = {
  armas: { nome: 'Combate com Armas Grandes', desc: 'Usando uma arma de duas mãos: se tirar 1 ou 2 no dado de dano, rola de novo (e fica com o novo).', quando: 'Você usa espada grande, malho, glaive etc. sem escudo.' },
  defesa: { nome: 'Defesa', desc: '+1 na CA enquanto estiver de armadura.', quando: 'Escolha segura para qualquer um. Se está em dúvida, escolha este.' },
  duelismo: { nome: 'Duelismo', desc: '+2 de dano com arma de uma mão quando não empunha outra arma (escudo pode).', quando: 'Você usa espada e escudo (o clássico).' },
  protecao: { nome: 'Proteção', desc: 'Reação: quando um inimigo ataca um aliado a até 1,5 m de você, ele ataca com desvantagem. Exige escudo.', quando: 'Você quer ser o guarda-costas do grupo.' },
};

// ---------- Características da classe ----------
// tipo: passiva | acao | bonus | reacao | livre | escolha
const classe: Feat[] = [
  { nv: 1, id: 'sentido', nome: 'Sentido Divino', tipo: 'acao', desc: 'Você sente a localização de celestiais, corruptores (demônios e diabos) e mortos-vivos a até 18 m, sem cobertura total. Até o fim do seu próximo turno. Também sente lugares consagrados ou profanados.', rec: 'sentido' },
  { nv: 1, id: 'cura', nome: 'Cura pelas Mãos', tipo: 'acao', desc: 'Toque uma criatura e cure PV tirando do seu "poço" (nível × 5). Pode curar qualquer quantidade, inclusive 1 PV. Gastar 5 pontos remove uma doença ou um veneno. Não funciona em mortos-vivos nem constructos.', rec: 'cura' },
  { nv: 2, id: 'estilo', nome: 'Estilo de Luta', tipo: 'passiva', desc: 'Seu estilo de combate escolhido (veja abaixo).' },
  { nv: 2, id: 'conjuracao', nome: 'Conjuração', tipo: 'passiva', desc: 'Você conjura magias divinas usando Carisma. Prepara magias a cada descanso longo e gasta espaços para conjurar. Não tem truques.' },
  { nv: 2, id: 'smite', nome: 'Destruição Divina', tipo: 'livre', desc: 'Ao acertar um ataque corpo a corpo com arma, você pode gastar um espaço de magia para causar dano radiante extra: 2d8 (espaço 1°), +1d8 por nível do espaço, até 5d8. +1d8 contra corruptor ou morto-vivo. Decida DEPOIS de acertar. Dobra no crítico.' },
  { nv: 3, id: 'saude', nome: 'Saúde Divina', tipo: 'passiva', desc: 'Você é imune a doenças.' },
  { nv: 3, id: 'juramento', nome: 'Juramento Sagrado', tipo: 'escolha', desc: 'Seu juramento dá magias sempre preparadas e opções de Canalizar Divindade.' },
  { nv: 5, id: 'extra', nome: 'Ataque Extra', tipo: 'passiva', desc: 'Quando usa a ação de Atacar, você ataca 2 vezes.' },
  { nv: 6, id: 'aura', nome: 'Aura de Proteção', tipo: 'passiva', desc: 'Você e aliados a até 3 m somam seu modificador de Carisma (mín. +1) em TODOS os testes de resistência. Precisa estar consciente.' },
  { nv: 10, id: 'coragem', nome: 'Aura de Coragem', tipo: 'passiva', desc: 'Você e aliados a até 3 m não podem ser amedrontados enquanto você estiver consciente.' },
  { nv: 11, id: 'smite2', nome: 'Destruição Divina Aprimorada', tipo: 'passiva', desc: 'Todo acerto corpo a corpo com arma causa +1d8 radiante, sem gastar nada.' },
  { nv: 14, id: 'toque', nome: 'Toque Purificador', tipo: 'acao', desc: 'Encerra uma magia sobre você ou sobre uma criatura voluntária que tocar. Usos = modificador de Carisma (mín. 1) por descanso longo.', rec: 'toque' },
  { nv: 18, id: 'auras18', nome: 'Aprimoramento de Aura', tipo: 'passiva', desc: 'Suas auras passam de 3 m para 9 m.' },
];
const canalizar = { nv: 3, nome: 'Canalizar Divindade', desc: 'Você tem 1 uso entre descansos (curto ou longo). Escolha UMA das opções do seu juramento.' };

// ---------- Juramentos ----------
const juramentos: Record<string, Juramento> = {
  devocao: {
    nome: 'Juramento de Devoção', resumo: 'O cavaleiro de armadura brilhante. Honesto, corajoso e protetor. Ótimo para iniciantes.',
    dogmas: ['Honestidade: não minta nem trapaceie', 'Coragem: não tenha medo de agir', 'Compaixão: ajude os fracos, puna quem os ameaça', 'Honra: faça o máximo de bem com o mínimo de mal', 'Dever: responda pelos seus atos e proteja quem foi confiado a você'],
    magias: { 3: ['Proteção contra o Bem e Mal', 'Santuário'], 5: ['Restauração Menor', 'Zona da Verdade'], 9: ['Sinal de Esperança', 'Dissipar Magia'], 13: ['Movimentação Livre', 'Guardião da Fé'], 17: ['Comunhão', 'Coluna de Chamas'] },
    feats: [
      { nv: 3, id: 'arma-sag', nome: 'Canalizar: Arma Sagrada', tipo: 'acao', cd: true, desc: 'Por 1 minuto sua arma recebe + modificador de Carisma nas jogadas de ataque (mín. +1), brilha (luz 6 m) e vira mágica. Sem concentração.' },
      { nv: 3, id: 'expulsar', nome: 'Canalizar: Expulsar o Profano', tipo: 'acao', cd: true, desc: 'Corruptores e mortos-vivos a até 9 m que vejam ou ouçam você: TR de Sabedoria ou fogem por 1 minuto (ou até sofrer dano) e não usam reações.' },
      { nv: 7, id: 'aura-dev', nome: 'Aura de Devoção', tipo: 'passiva', desc: 'Você e aliados a até 3 m não podem ser enfeitiçados enquanto você estiver consciente.' },
      { nv: 15, id: 'pureza', nome: 'Pureza de Espírito', tipo: 'passiva', desc: 'Você está sempre sob o efeito de Proteção contra o Bem e Mal.' },
      { nv: 20, id: 'halo', nome: 'Halo Sagrado', tipo: 'acao', desc: '1×/descanso longo, 1 minuto: luz solar de 9 m. Inimigos que começam o turno nela sofrem 10 radiante. Vantagem em TR contra magias de corruptores e mortos-vivos.', rec: 'capstone' },
    ],
  },
  ancioes: {
    nome: 'Juramento dos Anciões', resumo: 'Guardião da vida, da natureza e da luz. Proteção forte contra magia.',
    dogmas: ['Acenda a Luz: espalhe esperança com misericórdia e gentileza', 'Abrigue a Luz: defenda o bem, a beleza e o riso', 'Preserve Sua Própria Luz: deleite-se com música, arte e alegria', 'Seja a Luz: seja um guia para quem vive em desespero'],
    magias: { 3: ['Golpe Constritor', 'Falar com Animais'], 5: ['Raio Lunar', 'Passo Nebuloso'], 9: ['Ampliar Plantas', 'Proteção contra Energia'], 13: ['Tempestade de Gelo', 'Pele de Pedra'], 17: ['Comunhão com a Natureza', 'Caminhar em Árvores'] },
    feats: [
      { nv: 3, id: 'furia-nat', nome: 'Canalizar: Fúria da Natureza', tipo: 'acao', cd: true, desc: 'Vinhas prendem uma criatura a até 3 m: TR de Força ou Destreza (ela escolhe) ou fica impedida (ataques contra ela têm vantagem). Repete o TR no fim dos turnos dela.' },
      { nv: 3, id: 'expulsar-inf', nome: 'Canalizar: Expulsar os Infiéis', tipo: 'acao', cd: true, desc: 'Fadas e corruptores a até 9 m: TR de Sabedoria ou fogem por 1 minuto (ou até sofrer dano).' },
      { nv: 7, id: 'aura-vig', nome: 'Aura de Vigilância', tipo: 'passiva', desc: 'Você e aliados a até 3 m têm resistência (metade) a dano de MAGIAS.' },
      { nv: 15, id: 'sentinela', nome: 'Sentinela Imortal', tipo: 'reacao', desc: '1×/descanso longo: ao cair a 0 PV sem morrer, você fica com 1 PV. Você também não envelhece.', rec: 'sentinela' },
      { nv: 20, id: 'campeao', nome: 'Campeão dos Anciões', tipo: 'acao', desc: '1×/descanso longo, 1 minuto: recupera 10 PV no início de cada turno; magias de paladino de 1 ação viram ação bônus; inimigos a 3 m têm desvantagem nos TR contra suas magias e Canalizar Divindade.', rec: 'capstone' },
    ],
  },
  vinganca: {
    nome: 'Juramento de Vingança', resumo: 'O caçador de malfeitores. Maior dano contra um alvo (críticos frequentes). Menos "bonzinho".',
    dogmas: ['Combater o Mal Maior', 'Sem Misericórdia para os Malignos (seus inimigos jurados)', 'A Todo Custo: seus escrúpulos não impedem a justiça', 'Restituição: ajude quem foi prejudicado por seus inimigos'],
    magias: { 3: ['Perdição', 'Marca do Caçador'], 5: ['Imobilizar Pessoa', 'Passo Nebuloso'], 9: ['Velocidade', 'Proteção contra Energia'], 13: ['Banimento', 'Porta Dimensional'], 17: ['Imobilizar Monstro', 'Vidência'] },
    feats: [
      { nv: 3, id: 'abjurar', nome: 'Canalizar: Abjurar Inimigo', tipo: 'acao', cd: true, desc: 'Uma criatura a até 18 m: TR de Sabedoria (corruptores e mortos-vivos com desvantagem). Falhou: amedrontada, deslocamento 0, por 1 minuto ou até sofrer dano. Passou: deslocamento pela metade.' },
      { nv: 3, id: 'voto', nome: 'Canalizar: Voto de Inimizade', tipo: 'bonus', desc: 'Uma criatura a até 3 m: você tem VANTAGEM nos ataques contra ela por 1 minuto ou até ela cair a 0 PV. (No PDF aparece como "ação"; no livro original é ação bônus. Combine com o Mestre.)' },
      { nv: 7, id: 'vingador', nome: 'Vingador Implacável', tipo: 'reacao', desc: 'Ao acertar um ataque de oportunidade, você se move até metade do seu deslocamento logo depois, sem provocar novos ataques de oportunidade.' },
      { nv: 15, id: 'alma', nome: 'Alma de Vingança', tipo: 'reacao', desc: 'Quando a criatura sob seu Voto de Inimizade ataca, use sua reação para atacá-la corpo a corpo (se ao alcance).' },
      { nv: 20, id: 'anjo', nome: 'Anjo Vingador', tipo: 'acao', desc: '1×/descanso longo, 1 hora: asas (voo 18 m) e aura de ameaça de 9 m: inimigos fazem TR de Sabedoria ou ficam amedrontados (ataques contra eles têm vantagem).', rec: 'capstone' },
    ],
  },
};

// ---------- Talentos (regra opcional: no lugar do aumento de atributo) ----------
// ab = dá ação bônus; re = dá reação; pre = pré-requisito; asi = +1 em um destes; rec = indicado
const talentos: Talento[] = [
  { id: 'adepto-elem', nome: 'Adepto Elemental', pre: { conj: 1 }, desc: 'Suas magias ignoram resistência a um elemento; 1 nos dados vira 2.' },
  { id: 'adepto-marcial', nome: 'Adepto Marcial', desc: '2 manobras de Mestre de Batalha e 1 dado de superioridade (d6).' },
  { id: 'alerta', nome: 'Alerta', desc: '+5 em iniciativa; não é surpreendido; inimigos ocultos não ganham vantagem em você.' },
  { id: 'ambidestro', nome: 'Ambidestro', desc: '+1 CA com duas armas; pode usar duas armas não leves.' },
  { id: 'atacante-bestial', nome: 'Atacante Bestial', desc: '1×/turno, rerrole o dano da arma e fique com o melhor.' },
  { id: 'atirador-agu', nome: 'Atirador Aguçado', desc: 'Armas à distância: sem desvantagem de longa distância, ignora cobertura, -5 ataque/+10 dano.' },
  { id: 'atirador-mag', nome: 'Atirador de Magia', pre: { conj: 1 }, desc: 'Dobra o alcance de magias de ataque; ignora cobertura; 1 truque de ataque.' },
  { id: 'atleta', nome: 'Atleta', asi: ['for', 'des'], desc: '+1 For ou Des; levanta com pouco movimento; escalar sem custo extra.' },
  { id: 'ator', nome: 'Ator', asi: ['car'], desc: '+1 Car; vantagem para se passar por outra pessoa; imita vozes.' },
  { id: 'montado', nome: 'Combatente Montado', desc: 'Montado: vantagem contra desmontados menores que a montaria; pode redirecionar ataques da montaria para você.' },
  { id: 'conj-guerra', nome: 'Conjurador de Guerra', pre: { conj: 1 }, re: true, rec: true, desc: 'Vantagem para manter concentração; faz gestos de magia com as mãos ocupadas; pode lançar magia em vez de ataque de oportunidade.' },
  { id: 'conj-ritual', nome: 'Conjurador de Ritual', pre: { intsab: 13 }, desc: 'Livro de rituais com magias de ritual.' },
  { id: 'curandeiro', nome: 'Curandeiro', desc: 'Com kit de primeiros-socorros: estabiliza com 1 PV e cura 1d6+4+DV do alvo.' },
  { id: 'duelista-def', nome: 'Duelista Defensivo', pre: { des: 13 }, re: true, desc: 'Reação: com arma de acuidade, soma sua proficiência à CA contra um ataque.' },
  { id: 'esp-besta', nome: 'Especialista em Besta', desc: 'Ignora recarga; sem desvantagem adjacente; besta de mão como ação bônus.', ab: true },
  { id: 'esp-briga', nome: 'Especialista em Briga', asi: ['for', 'con'], ab: true, desc: '+1 For ou Con; desarmado 1d4; agarrar como ação bônus.' },
  { id: 'cavernas', nome: 'Explorador de Cavernas', desc: 'Vantagem para achar portas secretas e contra armadilhas; resistência a dano de armadilha.' },
  { id: 'imobilizador', nome: 'Imobilizador', pre: { for: 13 }, desc: 'Vantagem contra criatura agarrada; pode imobilizá-la (ambos impedidos).' },
  { id: 'iniciado', nome: 'Iniciado em Magia', desc: '2 truques e 1 magia de 1° nível de outra classe (1×/descanso longo).' },
  { id: 'investida', nome: 'Investida Poderosa', ab: true, desc: 'Após Disparada: ação bônus para atacar (+5 dano se correu 3 m) ou empurrar.' },
  { id: 'lider', nome: 'Líder Inspirador', pre: { car: 13 }, rec: true, desc: '10 minutos: até 6 criaturas ganham PV temporários = seu nível + mod. Carisma. Ótimo para paladinos.' },
  { id: 'haste', nome: 'Maestria em Arma de Haste', ab: true, re: true, rec: true, desc: 'Glaive/alabarda/bordão/lança longa: ataque bônus com o cabo (d4) e ataque de oportunidade quando o inimigo ENTRA no seu alcance.' },
  { id: 'arm-media', nome: 'Maestria em Armadura Média', desc: 'Sem desvantagem em Furtividade com armadura média; Des máx. +3 na CA.' },
  { id: 'arm-pesada', nome: 'Maestria em Armadura Pesada', asi: ['for'], desc: '+1 For; com armadura pesada, reduz em 3 o dano físico não mágico que você recebe.' },
  { id: 'matador', nome: 'Matador de Conjuradores', re: true, desc: 'Reação: ataca conjurador adjacente; desvantagem na concentração dele; vantagem em TR contra magias de adjacentes.' },
  { id: 'mente', nome: 'Mente Afiada', asi: ['int'], desc: '+1 Int; sabe o norte e a hora; memória perfeita de 1 mês.' },
  { id: 'mestre-armas', nome: 'Mestre de Armas', asi: ['for', 'des'], desc: '+1 For ou Des; proficiência com 4 armas.' },
  { id: 'mag', nome: 'Mestre de Armas Grandes', ab: true, rec: true, desc: 'Com arma pesada: -5 no ataque para +10 de dano. Ao critar ou derrubar um inimigo, ataque extra com ação bônus.' },
  { id: 'mestre-escudo', nome: 'Mestre de Escudo', ab: true, re: true, desc: 'Empurra com o escudo (ação bônus); soma o escudo no TR de Des; reação para evitar dano em TR de Des.' },
  { id: 'mobilidade', nome: 'Mobilidade', desc: '+3 m de deslocamento; Disparada ignora terreno difícil; não sofre ataques de oportunidade de quem atacou.' },
  { id: 'observador', nome: 'Observador', asi: ['int', 'sab'], desc: '+1 Int ou Sab; lê lábios; +5 em Percepção e Investigação passivas.' },
  { id: 'perito', nome: 'Perito', desc: 'Proficiência em 3 perícias ou ferramentas à escolha.' },
  { id: 'poliglota', nome: 'Poliglota', asi: ['int'], desc: '+1 Int; aprende 3 idiomas.' },
  { id: 'prot-leve', nome: 'Proteção Leve', asi: ['for'], desc: '+1 For e proficiência em armadura leve (o paladino já tem).' },
  { id: 'prot-mod', nome: 'Proteção Moderada', asi: ['for'], desc: '+1 For e proficiência em armadura média e escudos (o paladino já tem).' },
  { id: 'prot-pesada', nome: 'Proteção Pesada', asi: ['for'], desc: '+1 For e proficiência em armadura pesada (o paladino já tem).' },
  { id: 'resiliente', nome: 'Resiliente', asi: ['for', 'des', 'con', 'int', 'sab', 'car'], rec: true, desc: '+1 em um atributo e proficiência no teste de resistência dele. Ótimo em Constituição (concentração).' },
  { id: 'resistente', nome: 'Resistente', asi: ['con'], desc: '+1 Con; recupera mais PV com Dados de Vida.' },
  { id: 'robusto', nome: 'Robusto', rec: true, desc: '+2 PV por nível (retroativo). Simples e forte.' },
  { id: 'sentinela', nome: 'Sentinela', re: true, rec: true, desc: 'Ataque de oportunidade zera o deslocamento do alvo; Desengajar não protege contra você; reação quando um inimigo adjacente ataca outro.' },
  { id: 'sorrateiro', nome: 'Sorrateiro', pre: { des: 13 }, desc: 'Esconde-se com pouca cobertura; errar à distância não revela sua posição.' },
  { id: 'sortudo', nome: 'Sortudo', rec: true, rec2: { nome: 'Pontos de sorte', max: 3, rec: 'longo' }, desc: '3 pontos de sorte por dia: rolar um d20 extra em ataque, teste ou TR (ou contra ataque feito contra você).' },
];

// ---------- Armas e armaduras ----------
// dano, tipo de dano, c=corpo-a-corpo(true)/distância, acu=acuidade, arr=arremesso, duas=duas mãos, pes=pesada, leve, vers=dano 2 mãos, alc=alcance
const armas: Arma[] = [
  { n: 'Adaga', cat: 'simples', c: 1, dano: '1d4', dt: 'perfurante', acu: 1, leve: 1, arr: 1 },
  { n: 'Azagaia', cat: 'simples', c: 1, dano: '1d6', dt: 'perfurante', arr: 1 },
  { n: 'Bordão', cat: 'simples', c: 1, dano: '1d6', dt: 'concussão', vers: '1d8' },
  { n: 'Clava Grande', cat: 'simples', c: 1, dano: '1d8', dt: 'concussão', duas: 1, pes: 1 },
  { n: 'Foice Curta', cat: 'simples', c: 1, dano: '1d4', dt: 'cortante', leve: 1 },
  { n: 'Lança', cat: 'simples', c: 1, dano: '1d6', dt: 'perfurante', arr: 1, vers: '1d8' },
  { n: 'Maça', cat: 'simples', c: 1, dano: '1d6', dt: 'concussão' },
  { n: 'Machadinha', cat: 'simples', c: 1, dano: '1d6', dt: 'cortante', leve: 1, arr: 1 },
  { n: 'Martelo Leve', cat: 'simples', c: 1, dano: '1d4', dt: 'concussão', leve: 1, arr: 1 },
  { n: 'Porrete', cat: 'simples', c: 1, dano: '1d4', dt: 'concussão', leve: 1 },
  { n: 'Arco Curto', cat: 'simples', c: 0, dano: '1d6', dt: 'perfurante', duas: 1 },
  { n: 'Besta Leve', cat: 'simples', c: 0, dano: '1d8', dt: 'perfurante', duas: 1 },
  { n: 'Dardo', cat: 'simples', c: 0, dano: '1d4', dt: 'perfurante', acu: 1, arr: 1 },
  { n: 'Funda', cat: 'simples', c: 0, dano: '1d4', dt: 'concussão' },
  { n: 'Alabarda', cat: 'marcial', c: 1, dano: '1d10', dt: 'cortante', pes: 1, duas: 1, alc: 1 },
  { n: 'Cimitarra', cat: 'marcial', c: 1, dano: '1d6', dt: 'cortante', acu: 1, leve: 1 },
  { n: 'Chicote', cat: 'marcial', c: 1, dano: '1d4', dt: 'cortante', acu: 1, alc: 1 },
  { n: 'Espada Curta', cat: 'marcial', c: 1, dano: '1d6', dt: 'perfurante', acu: 1, leve: 1 },
  { n: 'Espada Grande', cat: 'marcial', c: 1, dano: '2d6', dt: 'cortante', pes: 1, duas: 1 },
  { n: 'Espada Longa', cat: 'marcial', c: 1, dano: '1d8', dt: 'cortante', vers: '1d10' },
  { n: 'Glaive', cat: 'marcial', c: 1, dano: '1d10', dt: 'cortante', pes: 1, duas: 1, alc: 1 },
  { n: 'Lança de Montaria', cat: 'marcial', c: 1, dano: '1d12', dt: 'perfurante', alc: 1 },
  { n: 'Lança Longa', cat: 'marcial', c: 1, dano: '1d10', dt: 'perfurante', pes: 1, duas: 1, alc: 1 },
  { n: 'Maça Estrela', cat: 'marcial', c: 1, dano: '1d8', dt: 'perfurante' },
  { n: 'Machado Grande', cat: 'marcial', c: 1, dano: '1d12', dt: 'cortante', pes: 1, duas: 1 },
  { n: 'Machado de Batalha', cat: 'marcial', c: 1, dano: '1d8', dt: 'cortante', vers: '1d10' },
  { n: 'Malho', cat: 'marcial', c: 1, dano: '2d6', dt: 'concussão', pes: 1, duas: 1 },
  { n: 'Mangual', cat: 'marcial', c: 1, dano: '1d8', dt: 'concussão' },
  { n: 'Martelo de Guerra', cat: 'marcial', c: 1, dano: '1d8', dt: 'concussão', vers: '1d10' },
  { n: 'Picareta de Guerra', cat: 'marcial', c: 1, dano: '1d8', dt: 'perfurante' },
  { n: 'Rapieira', cat: 'marcial', c: 1, dano: '1d8', dt: 'perfurante', acu: 1 },
  { n: 'Tridente', cat: 'marcial', c: 1, dano: '1d6', dt: 'perfurante', arr: 1, vers: '1d8' },
  { n: 'Arco Longo', cat: 'marcial', c: 0, dano: '1d8', dt: 'perfurante', pes: 1, duas: 1 },
  { n: 'Besta de Mão', cat: 'marcial', c: 0, dano: '1d6', dt: 'perfurante', leve: 1 },
  { n: 'Besta Pesada', cat: 'marcial', c: 0, dano: '1d10', dt: 'perfurante', pes: 1, duas: 1 },
];
// ca = base; des: 'full' soma Des inteiro | 'max2' | 'none'; forca = mínimo para não perder deslocamento
const armaduras: Armadura[] = [
  { n: 'Acolchoada', cat: 'leve', ca: 11, des: 'full', furt: 1 }, { n: 'Couro', cat: 'leve', ca: 11, des: 'full' }, { n: 'Couro Batido', cat: 'leve', ca: 12, des: 'full' },
  { n: 'Gibão de Peles', cat: 'média', ca: 12, des: 'max2' }, { n: 'Camisão de Malha', cat: 'média', ca: 13, des: 'max2' }, { n: 'Brunea', cat: 'média', ca: 14, des: 'max2', furt: 1 },
  { n: 'Peitoral', cat: 'média', ca: 14, des: 'max2' }, { n: 'Meia-Armadura', cat: 'média', ca: 15, des: 'max2', furt: 1 },
  { n: 'Cota de Anéis', cat: 'pesada', ca: 14, des: 'none', furt: 1 }, { n: 'Cota de Malha', cat: 'pesada', ca: 16, des: 'none', forca: 13, furt: 1 },
  { n: 'Cota de Talas', cat: 'pesada', ca: 17, des: 'none', forca: 15, furt: 1 }, { n: 'Placas', cat: 'pesada', ca: 18, des: 'none', forca: 15, furt: 1 },
];
const pacotes: Record<string, string[]> = {
  sacerdote: ['Mochila', 'Cobertor', '10 velas', 'Caixa de fogo', 'Caixa de esmolas', '2 blocos de incenso', 'Incensário', 'Vestes', '2 dias de rações', 'Cantil'],
  aventureiro: ['Mochila', 'Pé de cabra', 'Martelo', '10 pítons', '10 tochas', 'Caixa de fogo', '10 dias de rações', 'Cantil', 'Corda de cânhamo 15 m'],
};
// Poções do Guia do Mestre (SRD 5.1). Beber ou dar a alguém: ação (Usar um objeto). Só a de cura tem preço no Livro do Jogador.
const pocoes: { n: string; r: string; d: string }[] = [
  { n: 'Poção de cura', r: 'comum', d: 'Recupera 2d4 + 2 PV. Custa 50 po.' },
  { n: 'Poção de cura maior', r: 'incomum', d: 'Recupera 4d4 + 4 PV.' },
  { n: 'Poção de cura superior', r: 'rara', d: 'Recupera 8d4 + 8 PV.' },
  { n: 'Poção de cura suprema', r: 'muito rara', d: 'Recupera 10d4 + 20 PV.' },
  { n: 'Poção de escalada', r: 'comum', d: '1 hora: deslocamento de escalada igual ao de caminhada e vantagem em Atletismo para escalar.' },
  { n: 'Poção de amizade animal', r: 'incomum', d: '1 hora: pode conjurar Amizade Animal à vontade (CD 13).' },
  { n: 'Poção de crescimento', r: 'incomum', d: '1d4 horas: efeito de Aumentar da magia Aumentar/Reduzir, sem concentração.' },
  { n: 'Poção de respirar na água', r: 'incomum', d: '1 hora: respira debaixo d\'água.' },
  { n: 'Poção de resistência', r: 'incomum', d: '1 hora: resistência a um tipo de dano (o Mestre diz qual).' },
  { n: 'Poção de veneno', r: 'incomum', d: 'Parece uma poção de cura. Quem bebe sofre 3d6 de veneno e faz TR de Constituição CD 13; se falhar, fica envenenado Envenenado, sofre 3d6 de veneno no início de cada turno. No fim de cada turno repete o TR: cada sucesso tira 1d6 desse dano, e o veneno acaba quando chega a zero.' },
  { n: 'Poção de força do gigante da colina', r: 'incomum', d: '1 hora: Força vira 21.' },
  { n: 'Poção de força do gigante de pedra/gelo', r: 'rara', d: '1 hora: Força vira 23.' },
  { n: 'Poção de força do gigante de fogo', r: 'rara', d: '1 hora: Força vira 25.' },
  { n: 'Poção de força do gigante das nuvens', r: 'muito rara', d: '1 hora: Força vira 27.' },
  { n: 'Poção de força do gigante das tempestades', r: 'lendária', d: '1 hora: Força vira 29.' },
  { n: 'Poção de clarividência', r: 'rara', d: 'Efeito da magia Clarividência.' },
  { n: 'Poção de diminuição', r: 'rara', d: '1d4 horas: efeito de Reduzir da magia Aumentar/Reduzir, sem concentração.' },
  { n: 'Poção de forma gasosa', r: 'rara', d: '1 hora: efeito da magia Forma Gasosa, sem concentração. Pode encerrar com uma ação bônus.' },
  { n: 'Poção de heroísmo', r: 'rara', d: '1 hora: 10 PV temporários e efeito da magia Bênção, sem concentração.' },
  { n: 'Poção de leitura da mente', r: 'rara', d: '1 minuto: efeito da magia Detectar Pensamentos (CD 13).' },
  { n: 'Poção de invisibilidade', r: 'muito rara', d: '1 hora: invisível. Acaba se você atacar ou conjurar uma magia.' },
  { n: 'Poção de longevidade', r: 'muito rara', d: 'Rejuvenesce 1d6 + 6 anos. A cada nova dose, 10% de chance (cumulativo) de envelhecer em vez disso.' },
  { n: 'Poção de velocidade', r: 'muito rara', d: '1 minuto: efeito da magia Velocidade, sem concentração.' },
  { n: 'Poção de vitalidade', r: 'muito rara', d: 'Remove exaustão e cura doenças e venenos. Por 24 horas, cada Dado de Vida gasto cura o máximo.' },
  { n: 'Poção de voo', r: 'muito rara', d: '1 hora: deslocamento de voo igual ao de caminhada; pode pairar. Se acabar no ar, você cai.' },
];
const itensComuns = ['Símbolo sagrado', 'Água benta', 'Tochas (10)', 'Rações (1 dia)', 'Corda de cânhamo 15 m', 'Diamante (300 po) para Revivificar', 'Kit de primeiros-socorros', 'Mochila', 'Cantil'];

// ---------- Condições ----------
const condicoes: [string, string][] = [
  ['Agarrado', 'Deslocamento 0.'], ['Amedrontado', 'Desvantagem em ataques e testes enquanto vê a fonte do medo; não pode se aproximar dela.'],
  ['Atordoado', 'Incapacitado; falha em TR de For e Des; ataques contra você têm vantagem.'], ['Caído', 'Só rasteja; desvantagem nos seus ataques; corpo a corpo contra você tem vantagem.'],
  ['Cego', 'Falha em testes de visão; ataques contra você têm vantagem; os seus têm desvantagem.'], ['Enfeitiçado', 'Não pode atacar quem o enfeitiçou.'],
  ['Envenenado', 'Desvantagem em ataques e testes.'], ['Impedido', 'Deslocamento 0; ataques contra você têm vantagem; seus ataques têm desvantagem.'],
  ['Incapacitado', 'Sem ações nem reações (suas auras continuam se estiver consciente).'], ['Inconsciente', 'Incapacitado e caído; ataques contra você têm vantagem; corpo a corpo é crítico.'],
  ['Invisível', 'Ataques contra você têm desvantagem; os seus têm vantagem.'], ['Paralisado', 'Incapacitado; ataques contra você têm vantagem; corpo a corpo é crítico.'],
  ['Petrificado', 'Vira pedra; resistência a todo dano.'], ['Surdo', 'Falha em testes que dependem de ouvir.'],
];

// ---------- Glossário e guia ----------
const glossario: [string, string][] = [
  ['PV', 'Pontos de Vida. Chegou a 0, você cai inconsciente.'],
  ['CA', 'Classe de Armadura. Para um inimigo acertar você, o ataque dele precisa igualar ou passar esse número.'],
  ['d20', 'Dado de 20 faces. Você rola um d20 e soma bônus em ataques, testes e testes de resistência.'],
  ['Ataque', 'd20 + bônus de ataque ≥ CA do alvo = acertou. Aí rola o dano.'],
  ['Crítico', 'Tirou 20 natural no d20: acerta sempre e os dados de dano dobram.'],
  ['TR', 'Teste de Resistência: d20 + bônus contra a CD de uma magia ou efeito. Seus TR fortes: Sabedoria e Carisma.'],
  ['CD', 'Classe de Dificuldade: o número que você precisa alcançar num teste. A "CD da sua magia" é a dificuldade para os outros resistirem.'],
  ['Vantagem / Desvantagem', 'Rola 2d20: vantagem fica com o maior, desvantagem com o menor.'],
  ['Ação', 'A coisa principal do seu turno (atacar, conjurar etc.). Uma por turno.'],
  ['Ação bônus', 'Uma ação extra, só se algo da sua ficha permitir. Uma por turno.'],
  ['Reação', 'Algo que você faz fora do seu turno, quando acontece um gatilho. Uma por rodada.'],
  ['Espaço de magia', 'A "munição" das magias. Gasta ao conjurar. Volta no descanso longo.'],
  ['Concentração', 'Algumas magias só funcionam se você mantiver o foco. Só uma por vez. Ao sofrer dano: TR de Constituição (CD 10 ou metade do dano, o maior) ou perde a magia.'],
  ['Descanso curto', '1 hora. Recupera Canalizar Divindade e permite gastar Dados de Vida para curar.'],
  ['Descanso longo', '8 horas. Recupera tudo (PV, espaços, habilidades) e metade dos Dados de Vida.'],
  ['Dado de Vida', 'Dado d10 que você gasta em descanso curto para curar (rola e soma Constituição).'],
  ['Ataque de oportunidade', 'Reação: quando um inimigo sai do seu alcance, você pode atacá-lo.'],
  ['Corruptor', 'Demônios e diabos. Junto de mortos-vivos, são os alvos favoritos do paladino.'],
  ['Proficiência', 'Bônus que sobe com o nível (+2 a +6), somado em tudo em que você é treinado.'],
];
// ---------- Idiomas e ferramentas (LDJ cap. 2 e 4) ----------
const idiomasRaca: Record<string, string[]> = {
  'anao-colina': ['Comum', 'Anão'], 'anao-montanha': ['Comum', 'Anão'], 'alto-elfo': ['Comum', 'Élfico', '1 à escolha'], 'elfo-floresta': ['Comum', 'Élfico'],
  drow: ['Comum', 'Élfico'], 'halfling-pes-leves': ['Comum', 'Halfling'], 'halfling-robusto': ['Comum', 'Halfling'], humano: ['Comum', '1 à escolha'],
  'humano-var': ['Comum', '1 à escolha'], draconato: ['Comum', 'Dracônico'], 'gnomo-floresta': ['Comum', 'Gnômico'], 'gnomo-rochas': ['Comum', 'Gnômico'],
  'meio-elfo': ['Comum', 'Élfico', '1 à escolha'], 'meio-orc': ['Comum', 'Orc'], tiefling: ['Comum', 'Infernal'],
};
/** o que cada antecedente dá além das perícias: ferramentas e idiomas extras */
const antExtras: Record<string, { ferr: string[]; idiomas: number }> = {
  acolito: { ferr: [], idiomas: 2 }, artesao: { ferr: ['Ferramentas de artesão (uma)'], idiomas: 1 }, artista: { ferr: ['Kit de disfarce', 'Instrumento musical (um)'], idiomas: 0 },
  charlatao: { ferr: ['Kit de disfarce', 'Kit de falsificação'], idiomas: 0 }, criminoso: { ferr: ['Jogo (um tipo)', 'Ferramentas de ladrão'], idiomas: 0 },
  eremita: { ferr: ['Kit de herbalismo'], idiomas: 1 }, forasteiro: { ferr: ['Instrumento musical (um)'], idiomas: 1 }, heroi: { ferr: ['Ferramentas de artesão (uma)', 'Veículos terrestres'], idiomas: 0 },
  marinheiro: { ferr: ['Ferramentas de navegador', 'Veículos aquáticos'], idiomas: 0 }, nobre: { ferr: ['Jogo (um tipo)'], idiomas: 1 },
  orfao: { ferr: ['Kit de disfarce', 'Ferramentas de ladrão'], idiomas: 0 }, sabio: { ferr: [], idiomas: 2 }, soldado: { ferr: ['Jogo (um tipo)', 'Veículos terrestres'], idiomas: 0 },
};
/** alcance das armas de distância e de arremesso (normal/longo) */
const distancias: Record<string, string> = {
  Adaga: '6/18 m', Azagaia: '9/36 m', 'Lança': '6/18 m', Machadinha: '6/18 m', 'Martelo Leve': '6/18 m', Tridente: '6/18 m', Dardo: '6/18 m',
  'Arco Curto': '24/96 m', 'Besta Leve': '24/96 m', Funda: '9/36 m', 'Arco Longo': '45/180 m', 'Besta de Mão': '9/36 m', 'Besta Pesada': '30/120 m',
};

const primeiroCombate = [
  'Role a iniciativa (d20 + Destreza). Quem tirar mais age primeiro. O Mestre avisa a ordem.',
  'No seu turno, você pode: se mover, fazer 1 ação, e (se tiver) 1 ação bônus. A reação fica guardada.',
  'Para atacar: use o botão "Atacar" na página Jogar. Se acertar, role o dano.',
  'Se acertou e quer causar muito dano agora (ou foi crítico!), use a Destruição Divina: gasta um espaço de magia.',
  'Fique perto dos aliados (até 3 m) para dar a eles o bônus da Aura de Proteção (nível 6+).',
  'Se um aliado cair a 0 PV, use Cura pelas Mãos com 1 ponto: ele levanta com 1 PV.',
  'Terminou a luta? Descanso curto (1 h) recupera Canalizar Divindade. Descanso longo recupera tudo.',
];

export const D = { attrs, attrDesc, pericias, periciasClasse, periciaDesc, xp, espacos, nivelASI, racas, antecedentes, estilos, classe, canalizar, juramentos, talentos, armas, armaduras, pacotes, pocoes, itensComuns, condicoes, glossario, primeiroCombate, idiomasRaca, antExtras, distancias };
