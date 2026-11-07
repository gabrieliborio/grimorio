import type { Attr } from "./dados.ts";

export type { Attr };
export type TipoItem = "arma" | "armadura" | "escudo" | "item";

export interface Item {
  id: number;
  nome: string;
  qtd: number;
  tipo: TipoItem;
  ref: string | null;
  eq: boolean;
  duasMaos: boolean;
  /** valor de uma unidade, em po (itens que o Mestre dá) */
  valor?: number;
  /** o que o Mestre disse sobre o item */
  nota?: string;
}

export interface Contador {
  nome: string;
  max: number;
  rec: "curto" | "longo";
  usado: number;
}

/** Resultado do último ataque do turno (rolagens e estado do dano). */
export interface UltimoAtaque {
  id: number | "des";
  melee: boolean;
  arma: boolean;
  acertou: boolean | null;
  crit: boolean;
  dano: boolean;
  smite: boolean;
  origem: string;
  bonusTipo: string | null;
  mag: boolean;
  marcado: boolean;
}

export type TipoAcao = "acao" | "bonus" | "reacao";

export interface Turno {
  acao: boolean;
  bonus: boolean;
  reacao: boolean;
  objeto: boolean;
  mov: number;
  disparada: boolean;
  ataquesRest: number;
  atacou: boolean;
  armasUsadas: (string | null)[];
  atqBonus: { tipo: string; feito: boolean } | null;
  derrubou?: boolean;
  magia: boolean;
  magiaBonus: boolean;
  morte: boolean;
  esquiva: boolean;
  ultimo: UltimoAtaque | null;
}

/** Alguém na ordem de iniciativa: você, aliados e monstros. */
export interface Combatente {
  id: number;
  nome: string;
  ini: number;
  tipo: "eu" | "aliado" | "inimigo";
  /** derrotado ou fora da luta: a vez pula essa linha */
  fora: boolean;
}

/** Ordem de iniciativa do combate atual. `vez` é o id de quem está agindo. */
export interface OrdemIniciativa {
  lista: Combatente[];
  vez: number;
  rodada: number;
  seq: number;
  /** seu primeiro turno ainda não chegou (o turno já foi preparado ao iniciar o combate) */
  primeiraVez: boolean;
  /** alguém já passou a vez (a ordem da rodada 1 deixou de ser montagem) */
  passou: boolean;
}

export interface Personagem {
  v: number;
  nome: string;
  racaId: string;
  antId: string;
  nivel: number;
  xp: number;
  atr: Record<Attr, number>;
  pericias: string[];
  salvaExtra: Attr[];
  estilo: string | null;
  juramento: string | null;
  talentos: string[];
  hpGanhos: number[];
  pvAtual: number;
  pvTemp: number;
  dvGastos: number;
  morte: { s: number; f: number };
  exaustao: number;
  espacosUsados: number[];
  usos: Record<string, number>;
  preparadas: string[];
  concentracao: string | null;
  concFim: number | null;
  smitePend: { n: string; slot: number } | null;
  inv: Item[];
  po: number;
  /** as outras moedas da bolsa (o ouro fica em po) */
  moedas?: Partial<Record<"pc" | "pp" | "pe" | "pl", number>>;
  condicoes: string[];
  contadores: Contador[];
  turno: Turno;
  emCombate: boolean;
  rodada: number;
  armaSag: boolean;
  armaSagFim: number | null;
  voto: boolean;
  votoFim: number | null;
  trocaLiberada: boolean;
  idSeq: number;
  iniciativa?: OrdemIniciativa | null;
  /** Inspiração heroica dada pelo Mestre (LDJ p. 125) */
  inspiracao?: boolean;
  /** anotações livres do jogador */
  notas?: string;
}

/** Conta detalhada devolvida pelas funções "...Partes". */
export type Linha = [string, number | string];
export interface Partes {
  total: number;
  partes: Linha[];
  notas: string[];
}
