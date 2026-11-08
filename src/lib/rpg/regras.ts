// Lógica de regras do Paladino (sem interface). Depende de D (dados.js) e M (magias.js).
// C = o personagem (objeto simples, salvo em JSON).
// Cada número importante tem uma função "...Partes" que devolve a conta detalhada {total, partes:[[rótulo, valor]], notas}.
import { D } from './dados.ts';
import { M, type Magia } from './magias.ts';
import type { Personagem, Item, Linha, TipoAcao, Attr, Partes } from './types.ts';
import type { Arma, Talento } from './dados.ts';

export const mod = (v: number) => Math.floor((v - 10) / 2);
export const sinal = (n: number) => (n >= 0 ? '+' : '') + n;
export const prof = (n: number) => (n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : 6);
export const raca = (c: Personagem) => D.racas.find(r => r.id === c.racaId) || D.racas[0];
export const ant = (c: Personagem) => D.antecedentes.find(a => a.id === c.antId) || D.antecedentes[0];
export const m = (c: Personagem, a: Attr) => mod(c.atr[a]);
export const tem = (c: Personagem, id: string) => c.talentos.includes(id);
export const nomeAttr = (a: string) => D.attrs.find(x => x[0] === a)![1];
const soma = (ps: Linha[]) => ps.reduce((s: number, p) => s + (typeof p[1] === 'number' ? p[1] : 0), 0);

// ---------- condições ----------
export const INCAP = ['Atordoado', 'Incapacitado', 'Inconsciente', 'Paralisado', 'Petrificado'];
export const SEM_MOV = ['Agarrado', 'Impedido', 'Atordoado', 'Paralisado', 'Inconsciente', 'Petrificado'];
export const FALHA_FOR_DES = ['Atordoado', 'Paralisado', 'Inconsciente', 'Petrificado'];
export const morto = (c: Personagem) => c.morte.f >= 3;
export const incapacitado = (c: Personagem) => c.pvAtual === 0 || c.condicoes.some(x => INCAP.includes(x));
export const motivoIncap = (c: Personagem) => (morto(c) ? 'Você morreu.' : c.pvAtual === 0 ? 'Você está com 0 PV (inconsciente): não pode agir.' : 'Você está ' + c.condicoes.find(x => INCAP.includes(x))!.toLowerCase() + ': não pode fazer ações nem reações.');
export const desvAtaque = (c: Personagem): string[] => {
  const r = c.condicoes.filter(x => ['Envenenado', 'Caído', 'Cego', 'Impedido', 'Amedrontado'].includes(x));
  if (c.exaustao >= 3) r.push('Exaustão 3+');
  return r;
};

/** Soma, em po, dos itens com valor (valor × quantidade). */
/** Bolsa inteira convertida em po: 1 pl = 10 po, 1 pe = 1/2, 1 pp = 1/10, 1 pc = 1/100 (PHB p. 143). */
export const totalPo = (c: Personagem) => { const m = c.moedas ?? {}; return c.po + (m.pl ?? 0) * 10 + (m.pe ?? 0) / 2 + (m.pp ?? 0) / 10 + (m.pc ?? 0) / 100; };
export const valorItens = (c: Personagem) => c.inv.reduce((t, i) => t + (i.valor ?? 0) * i.qtd, 0);
export const vantAtaque = (c: Personagem): string[] => c.condicoes.filter(x => x === 'Invisível');
export const desvTeste = (c: Personagem): string[] => {
  const r = c.condicoes.filter(x => ['Envenenado', 'Amedrontado'].includes(x));
  if (c.exaustao >= 1) r.push('Exaustão 1+');
  return r;
};

// ---------- pontos de vida ----------
export const pvPartes = (c: Personagem): Partes => {
  const n = c.nivel, con = m_(c, 'con');
  const partes: Linha[] = [['Nível 1: valor máximo do d10', 10]];
  if (c.hpGanhos.length) partes.push([`Níveis 2 a ${n}: d10 rolado ou 6 fixo (${c.hpGanhos.join(' + ')})`, soma(c.hpGanhos.map(x => ['', x]))]);
  partes.push([`Constituição ${sinal(con)} × ${n} nível(is)`, con * n]);
  if (tem(c, 'robusto')) partes.push([`Talento Robusto: +2 × ${n}`, 2 * n]);
  if (raca_(c).pv) partes.push([`Tenacidade Anã: +1 × ${n}`, n]);
  let total = Math.max(1, soma(partes));
  const notas = [];
  if (c.exaustao >= 4) { total = Math.floor(total / 2); notas.push('Exaustão nível 4+: seu máximo de PV cai pela metade.'); }
  return { total, partes, notas };
};
export const maxPV = (c: Personagem) => pvPartes(c).total;

// ---------- números derivados ----------
export const espacosMax = (c: Personagem) => (D.espacos[c.nivel] || []).slice();
export const maiorEspaco = (c: Personagem) => espacosMax(c).length;
export const prepPartes = (c: Personagem): Partes => {
  if (c.nivel < 2) return { total: 0, partes: [['Paladino nível 1 ainda não conjura', 0]], notas: [] };
  const car = m_(c, 'car'), meio = Math.floor(c.nivel / 2), t = car + meio;
  return { total: Math.max(1, t), partes: [['Modificador de Carisma', car], [`Metade do nível de paladino (${c.nivel} ÷ 2, para baixo)`, meio]], notas: t < 1 ? ['Mínimo de 1 magia.'] : [] };
};
export const preparadasMax = (c: Personagem) => prepPartes(c).total;
export const cdPartes = (c: Personagem): Partes => ({ total: 8 + prof(c.nivel) + m_(c, 'car'), partes: [['Base fixa', 8], ['Bônus de proficiência', prof(c.nivel)], ['Modificador de Carisma', m_(c, 'car')]], notas: [] });
export const cd = (c: Personagem) => cdPartes(c).total;
export const poco = (c: Personagem) => 5 * c.nivel;
export const ataques = (c: Personagem) => (c.nivel >= 5 ? 2 : 1);
export const aura = (c: Personagem) => (c.nivel >= 6 ? { bonus: Math.max(1, m_(c, 'car')), alcance: c.nivel >= 18 ? 9 : 3 } : null);
export const iniPartes = (c: Personagem): Partes => {
  const p: Linha[] = [['Modificador de Destreza', m_(c, 'des')]];
  if (tem(c, 'alerta')) p.push(['Talento Alerta', 5]);
  return { total: soma(p), partes: p, notas: [] };
};
export const iniciativa = (c: Personagem) => iniPartes(c).total;
export const usosMax = (c: Personagem, k: string) => ({
  sentido: Math.max(0, 1 + m_(c, 'car')), toque: Math.max(1, m_(c, 'car')),
  canalizar: 1, capstone: 1, sentinela: 1,
} as Record<string, number>)[k] || 0;

export const salvaProf = (c: Personagem, a: Attr) => a === 'sab' || a === 'car' || (c.salvaExtra || []).includes(a);
export const salvaPartes = (c: Personagem, a: Attr): Partes => {
  const p: Linha[] = [['Modificador de ' + nomeAttr(a), m_(c, a)]];
  if (salvaProf(c, a)) p.push(['Proficiência (você é treinado neste teste)', prof(c.nivel)]);
  const au = aura(c);
  if (au && !incapacitado(c)) p.push(['Aura de Proteção (vale para você também)', au.bonus]);
  const notas = [];
  if (['for', 'des'].includes(a)) { const f = c.condicoes.find(x => FALHA_FOR_DES.includes(x)); if (f) notas.push(`${f}: você falha automaticamente neste teste.`); }
  if (a === 'des' && c.condicoes.includes('Impedido')) notas.push('Impedido: desvantagem neste teste.');
  if (c.exaustao >= 3) notas.push('Exaustão 3+: desvantagem em testes de resistência.');
  return { total: soma(p), partes: p, notas };
};
export const salva = (c: Personagem, a: Attr) => salvaPartes(c, a).total;
export const periciaPartes = (c: Personagem, id: string): Partes => {
  const per = D.pericias.find(x => x[0] === id)!;
  const p: Linha[] = [['Modificador de ' + nomeAttr(per[2]), m_(c, per[2])]];
  if (c.pericias.includes(id)) p.push(['Proficiência (você é treinado)', prof(c.nivel)]);
  const notas = desvTeste(c).map(x => x + ': desvantagem em testes de habilidade.');
  if (id === 'furtividade') { const a = equipados(c, 'armadura')[0]; if (a && armadura(a.ref)?.furt) notas.push(`${a.nome}: desvantagem em Furtividade.`); }
  return { total: soma(p), partes: p, notas };
};
export const periciaBonus = (c: Personagem, id: string) => periciaPartes(c, id).total;
export const passiva = (c: Personagem, id: string) => 10 + periciaBonus(c, id);

// ---------- sentidos, proficiências, idiomas e defesas ----------
export const visaoEscuro = (c: Personagem) => raca(c).tracos.find(t => /^Visão no escuro/.test(t)) ?? null;
export const proficiencias = (c: Personagem) => {
  const ex = D.antExtras[c.antId] ?? { ferr: [], idiomas: 0 };
  const idiomas = [...(D.idiomasRaca[c.racaId] ?? ['Comum'])];
  if (ex.idiomas) idiomas.push(`${ex.idiomas} à escolha (antecedente)`);
  return { armaduras: ['Todas as armaduras', 'escudos'], armas: ['Armas simples', 'armas marciais'], ferramentas: ex.ferr, idiomas };
};
/** resistências, imunidades e vantagens contra efeitos (raça e características) */
export const defesas = (c: Personagem) => {
  const out = raca(c).tracos.filter(t => /vantagem (em TR |e resist|contra)|resistência|imune|não o põe para dormir/i.test(t) && !/^Visão/.test(t));
  const fs: Record<string, string> = { saude: 'Saúde Divina: imune a doenças', coragem: 'Aura de Coragem: não pode ser amedrontado', 'aura-dev': 'Aura de Devoção: não pode ser enfeitiçado', 'aura-vig': 'Aura de Vigilância: resistência a dano de magias', pureza: 'Pureza de Espírito: Proteção contra o Bem e Mal' };
  caracteristicas(c).forEach(f => { if (f.id && fs[f.id]) out.push(fs[f.id]!); });
  return out;
};

// ---------- equipamento ----------
export const arma = (ref: string | null | undefined) => D.armas.find(a => a.n === ref);
/** alcance do ataque: corpo a corpo (1,5 m ou 3 m com a propriedade alcance), distância ou arremesso */
export const faixa = (W: Arma | undefined) => {
  if (!W) return '1,5 m';
  if (!W.c) return D.distancias[W.n] ?? '—';
  const corpo = W.alc ? '3 m' : '1,5 m';
  return W.arr && D.distancias[W.n] ? `${corpo} ou arremesso ${D.distancias[W.n]}` : corpo;
};
export const propriedades = (W: Arma | undefined) => !W ? [] : [
  W.cat === 'marcial' ? 'Marcial' : 'Simples', W.acu ? 'Acuidade' : '', W.leve ? 'Leve' : '', W.pes ? 'Pesada' : '', W.duas ? 'Duas mãos' : '',
  W.vers ? `Versátil (${W.vers})` : '', W.alc ? 'Alcance' : '', W.arr ? 'Arremesso' : '', !W.c ? 'Munição' : '',
].filter(Boolean);
/** a perícia tem desvantagem agora (armadura, condição, exaustão)? */
export const periciaDesv = (c: Personagem, id: string) => periciaPartes(c, id).notas.some(n => n.includes('desvantagem'));
export const armadura = (ref: string | null | undefined) => D.armaduras.find(a => a.n === ref);
export const equipados = (c: Personagem, tipo: string) => c.inv.filter(i => i.eq && i.tipo === tipo);
export const maosItem = (i: Item) => { if (i.tipo === 'escudo') return 1; const W = arma(i.ref); return W ? (W.duas || i.duasMaos ? 2 : 1) : 0; };
export const maosUsadas = (c: Personagem) => c.inv.filter(i => i.eq && (i.tipo === 'arma' || i.tipo === 'escudo')).reduce((s, i) => s + maosItem(i), 0);

export const caPartes = (c: Personagem): Partes & { nome: string } => {
  const arm = equipados(c, 'armadura')[0], esc = equipados(c, 'escudo').length > 0, des = m_(c, 'des');
  const p: Linha[] = [], notas = [];
  let nome = 'sem armadura';
  if (arm) {
    const A = armadura(arm.ref)!;
    nome = A.n;
    p.push([`Armadura: ${A.n} (${A.cat})`, A.ca]);
    if (A.des === 'full') p.push(['Modificador de Destreza (armadura leve soma inteiro)', des]);
    if (A.des === 'max2') p.push(['Modificador de Destreza (armadura média: no máximo +2)', Math.min(2, des)]);
    if (A.des === 'none') notas.push('Armadura pesada não soma Destreza (nem tira, se for negativa).');
    if (A.forca && c.atr.for < A.forca && !raca_(c).id.startsWith('anao')) notas.push(`${A.n} pede Força ${A.forca}: você perde 3 m de deslocamento.`);
    if (A.furt) notas.push('Esta armadura dá desvantagem em Furtividade.');
    if (c.estilo === 'defesa') p.push(['Estilo de Luta: Defesa (só com armadura)', 1]);
  } else p.push(['Base sem armadura', 10], ['Modificador de Destreza', des]);
  if (esc) p.push(['Escudo', 2]);
  return { total: soma(p), partes: p, notas, nome: nome + (esc ? ' + escudo' : '') };
};
export const ca = (c: Personagem) => { const r = caPartes(c); return { valor: r.total, nome: r.nome, avisos: r.notas.filter(n => !n.startsWith('Armadura pesada')) }; };

export const deslocPartes = (c: Personagem): Partes => {
  const raca = raca_(c), p: Linha[] = [['Deslocamento da sua raça', raca.vel]], notas: string[] = [];
  if (tem(c, 'mobilidade')) p.push(['Talento Mobilidade', 3]);
  const arm = equipados(c, 'armadura')[0];
  if (arm) { const A = armadura(arm.ref)!; if (A.forca && c.atr.for < A.forca && !raca.id.startsWith('anao')) p.push([`${A.n} sem Força ${A.forca}`, -3]); }
  let total = soma(p);
  if (c.exaustao >= 2) { total = total / 2; notas.push('Exaustão 2+: deslocamento pela metade.'); }
  const zero = c.condicoes.find(x => SEM_MOV.includes(x)) || (c.exaustao >= 5 ? 'Exaustão 5' : null) || (c.pvAtual === 0 ? '0 PV' : null);
  if (zero) { total = 0; notas.push(`${zero}: deslocamento 0.`); }
  return { total: Math.max(0, total), partes: p, notas };
};
export const desloc = (c: Personagem) => deslocPartes(c).total;

// ---------- ataque e dano ----------
const ATRIB_ARMA = (c: Personagem, W: Arma | null | undefined): [string, number] => {
  if (!W) return ['Força', m_(c, 'for')];
  if (!W.c) return ['Destreza (arma à distância)', m_(c, 'des')];
  if (W.acu) return m_(c, 'des') > m_(c, 'for') ? ['Destreza (arma de acuidade: usa a maior)', m_(c, 'des')] : ['Força (arma de acuidade: usa a maior)', m_(c, 'for')];
  return ['Força', m_(c, 'for')];
};
// o = { mag: usar -5/+10, bonusTipo: 'mag'|'haste'|'duas'|null }
export const ataquePartes = (c: Personagem, item: Item | null, o: { mag?: boolean } = {}): Partes => {
  const W = item ? arma(item.ref) : null;
  const p: Linha[] = [ATRIB_ARMA(c, W), ['Bônus de proficiência', prof(c.nivel)]], notas = [];
  if (W && c.armaSag) p.push(['Arma Sagrada (Carisma, mín. +1)', Math.max(1, m_(c, 'car'))]);
  if (o.mag && W && W.pes && W.c && tem(c, 'mag')) p.push(['Mestre de Armas Grandes (troca acerto por dano)', -5]);
  if (W && W.pes && raca_(c).pequeno) notas.push('Criatura Pequena com arma pesada: desvantagem.');
  if (W && !W.c) notas.push('Atacar à distância com um inimigo a 1,5 m de você dá desvantagem.');
  return { total: soma(p), partes: p, notas };
};
export const modoAtaque = (c: Personagem, item: Item | null, escolha = 0, o: { voto?: boolean } = {}) => {
  const W = item ? arma(item.ref) : null;
  const v = [...vantAtaque(c)], d = [...desvAtaque(c)];
  if (escolha > 0) v.push('vantagem marcada por você'); if (escolha < 0) d.push('desvantagem marcada por você');
  if (o.voto) v.push('Voto de Inimizade');
  if (W && W.pes && raca_(c).pequeno) d.push('Pequeno com arma pesada');
  return { modo: v.length && d.length ? 0 : v.length ? 1 : d.length ? -1 : 0, vant: v, desv: d };
};

// o = { mag, bonusTipo, marcado (alvo da Marca do Caçador) }
export const danoPartes = (c: Personagem, item: Item | null, o: { mag?: boolean; bonusTipo?: string | null; marcado?: boolean } = {}) => {
  const W = item ? arma(item.ref) : null, notas: string[] = [], fixos: Linha[] = [];
  const dados: { rot: string; dado: string; tipo: string; arma?: boolean; gwf?: boolean; smite?: boolean }[] = [];
  const duas = !!(W && (W.duas || (W.vers && item?.duasMaos)));
  if (!W) { fixos.push(['Ataque desarmado: dano base', 1], ['Modificador de Força', m_(c, 'for')]); return { dados, fixos, notas: ['Dano de concussão.'], tipo: 'concussão', melee: true, arma: false }; }
  const gwf = !!(c.estilo === 'armas' && W.c && duas && o.bonusTipo !== 'haste');
  if (o.bonusTipo === 'haste') dados.push({ rot: 'Outra ponta da arma (Maestria em Arma de Haste)', dado: '1d4', tipo: 'concussão', arma: true });
  else dados.push({ rot: `${W.n}${W.vers ? (duas ? ' (com 2 mãos)' : ' (com 1 mão)') : ''}`, dado: duas && W.vers ? W.vers : W.dano, tipo: W.dt, arma: true, gwf });
  const [rot, m] = ATRIB_ARMA(c, W);
  if (o.bonusTipo === 'duas' && m > 0) notas.push('Ataque com a segunda arma: o modificador positivo não entra no dano.');
  else fixos.push(['Modificador de ' + rot.split(' ')[0], m]);
  if (c.estilo === 'duelismo' && W.c && !duas && equipados(c, 'arma').length === 1 && o.bonusTipo !== 'duas') fixos.push(['Estilo Duelismo (uma arma, uma mão)', 2]);
  if (o.mag && W.pes && W.c && tem(c, 'mag')) fixos.push(['Mestre de Armas Grandes', 10]);
  if (gwf) notas.push('Estilo Armas Grandes: 1 ou 2 nos dados da arma são rolados de novo (uma vez).');
  if (W.c && c.nivel >= 11) dados.push({ rot: 'Destruição Divina Aprimorada', dado: '1d8', tipo: 'radiante' });
  const conc = c.concentracao && magia(c.concentracao);
  if (conc && conc.porAcerto && (!conc.porAcerto.soAlvo || o.marcado)) dados.push({ rot: conc.n + ' (magia ativa)', dado: conc.porAcerto.dado, tipo: conc.porAcerto.tipo === 'arma' ? W.dt : conc.porAcerto.tipo });
  if (conc && conc.porAcerto && conc.porAcerto.soAlvo && !o.marcado) notas.push('Marca do Caçador só soma contra o alvo marcado.');
  if (c.smitePend) {
    const mg = magia(c.smitePend.n)!, sm = mg.smite!;
    if (sm.alvo === 'corpo' && !W.c) notas.push(`${c.smitePend.n} só ativa em ataque corpo a corpo.`);
    else if (sm.dado) dados.push({ rot: `${c.smitePend.n} (ativa neste acerto)`, dado: dadoEscalado(sm, c.smitePend.slot, mg.l), tipo: sm.tipo, smite: true });
    else notas.push(`${c.smitePend.n}: ${sm.efeito}`);
  }
  return { dados, fixos, notas, tipo: W.dt, melee: !!W.c, arma: true };
};
export const dadoEscalado = (sm: { dado: string; esc?: string }, slot: number, nivel: number) => {
  if (!sm.esc || slot <= nivel) return sm.dado;
  const [n, f] = sm.dado.split('d').map(Number), [en] = sm.esc.split('d').map(Number);
  return (n + en * (slot - nivel)) + 'd' + f;
};

// ---------- Destruição Divina ----------
export const smiteDados = (slot: number, inimigoMau: boolean) => Math.min(5, 1 + slot) + (inimigoMau ? 1 : 0);
export const smitePartes = (slot: number, mau: boolean): Omit<Partes, 'total'> & { total: string } => {
  const p: Linha[] = [['Espaço de 1° nível', '2d8']];
  if (slot > 1) p.push([`+1d8 por nível acima do 1° (espaço de ${slot}°)`, `+${Math.min(3, slot - 1)}d8`]);
  if (slot >= 5) p.push(['Limite: no máximo 5d8 (espaço de 5° não passa disso)', '']);
  if (mau) p.push(['Alvo é corruptor ou morto-vivo', '+1d8']);
  return { total: smiteDados(slot, mau) + 'd8', partes: p, notas: ['Dano radiante. Num crítico, todos esses dados dobram.'] };
};

// ---------- dados ----------
export const rolar = (expr: string, rng = Math.random, dobrar = false) => {
  const partes: { tipo: 'dado' | 'fixo'; txt: string; soma: number; rolls?: number[] }[] = [];
  let total = 0;
  const re = /([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/gi;
  let m;
  const s = expr.replace(/\s+/g, '');
  while ((m = re.exec(s))) {
    if (m[3]) {
      const sgn = m[1] === '-' ? -1 : 1, n = (parseInt(m[2] || '1', 10)) * (dobrar ? 2 : 1), f = parseInt(m[3], 10);
      const rolls = Array.from({ length: Math.min(n, 100) }, () => 1 + Math.floor(rng() * f));
      const sm = rolls.reduce((a, x) => a + x, 0) * sgn;
      total += sm; partes.push({ tipo: 'dado', txt: `${sgn < 0 ? '-' : ''}${n}d${f}`, rolls, soma: sm });
    } else if (m[5]) {
      const v = (m[4] === '-' ? -1 : 1) * parseInt(m[5], 10);
      total += v; partes.push({ tipo: 'fixo', txt: String(v), soma: v });
    }
  }
  return { total, partes, expr };
};
export const d20 = (bonus = 0, modo = 0, rng = Math.random) => {
  const a = 1 + Math.floor(rng() * 20), b = 1 + Math.floor(rng() * 20);
  const nat = modo > 0 ? Math.max(a, b) : modo < 0 ? Math.min(a, b) : a;
  return { nat, outro: modo ? (nat === a ? b : a) : null, total: nat + bonus, crit: nat === 20, falha: nat === 1, modo };
};
// Rola o dano detalhado (crit dobra os dados; Armas Grandes rerrola 1-2; Ataques Selvagens no crítico)
export const rolarDano = (c: Personagem, dp: ReturnType<typeof danoPartes>, crit: boolean, rng = Math.random) => {
  const linhas: { rot: string; dado: string; rolls: number[]; rerr: number[]; soma: number; tipo: string }[] = [];
  dp.dados.forEach((d, i) => {
    const [n, f] = d.dado.split('d').map(Number);
    let qtd = n * (crit ? 2 : 1);
    if (crit && i === 0 && d.arma && dp.melee && raca_(c).id === 'meio-orc') qtd += 1;
    const rolls: number[] = [], rerr: number[] = [];
    for (let k = 0; k < qtd; k++) {
      let r = 1 + Math.floor(rng() * f);
      if (d.gwf && r <= 2) { rerr.push(r); r = 1 + Math.floor(rng() * f); }
      rolls.push(r);
    }
    linhas.push({ rot: d.rot, dado: qtd + 'd' + f, rolls, rerr, soma: rolls.reduce((a, x) => a + x, 0), tipo: d.tipo });
  });
  const fixo = soma(dp.fixos);
  const total = Math.max(0, linhas.reduce((a, l) => a + l.soma, 0) + fixo);
  const porTipo: Record<string, number> = {};
  linhas.forEach(l => { porTipo[l.tipo] = (porTipo[l.tipo] || 0) + l.soma; });
  porTipo[dp.tipo] = (porTipo[dp.tipo] || 0) + fixo;
  return { total, linhas, fixos: dp.fixos, porTipo };
};

// ---------- magias ----------
export const magia = (n: string) => M.find(m => m.n === n);
export const magiasJuramento = (c: Personagem) => {
  const J = c.juramento && D.juramentos[c.juramento];
  if (!J) return [];
  return Object.keys(J.magias).filter(k => +k <= c.nivel).flatMap(k => J.magias[+k]!);
};
export const listaPaladino = (c: Personagem) => M.filter(m => m.f === 'P' && m.l <= maiorEspaco(c));
export const juramentoNivel = (c: Personagem, nv: number) => (c.nivel >= nv ? c.juramento : null);
export const encerrarConc = (c: Personagem) => { c.concentracao = null; c.concFim = null; c.smitePend = null; };

// verifica (sem gastar) se dá para conjurar agora
export const podeConjurar = (c: Personagem, mg: Magia, slot: number) => {
  if (incapacitado(c)) return { ok: false as const, msg: motivoIncap(c) };
  if (slot < mg.l) return { ok: false as const, msg: `${mg.n} é de ${mg.l}° nível: precisa de um espaço de ${mg.l}° ou maior.` };
  const max = espacosMax(c);
  if (!max[slot - 1]) return { ok: false as const, msg: `Você não tem espaços de ${slot}° nível.` };
  if (c.espacosUsados[slot - 1] >= max[slot - 1]) return { ok: false as const, msg: `Seus espaços de ${slot}° nível acabaram (voltam no descanso longo).` };
  if (c.emCombate) {
    const t = c.turno;
    if (mg.t === 'ação') {
      if (t.acao) return { ok: false as const, msg: 'Você já usou sua ação neste turno.' };
      if (t.magiaBonus) return { ok: false as const, msg: 'Regra: no turno em que você conjura uma magia com ação bônus, só pode conjurar outra se for um truque. Você não tem truques.' };
    } else if (mg.t === 'ação bônus') {
      if (t.bonus) return { ok: false as const, msg: 'Você já usou sua ação bônus neste turno.' };
      if (t.magia) return { ok: false as const, msg: 'Regra: se você conjura uma magia com ação bônus, não pode conjurar outra magia no mesmo turno (só truques). Você já conjurou uma neste turno.' };
    } else return { ok: false as const, msg: `${mg.n} leva ${mg.tempo} para conjurar: não dá para usar no meio do combate.` };
  }
  return { ok: true as const };
};
export const conjurar = (c: Personagem, nomeMagia: string, slot: number) => {
  const mg = magia(nomeMagia);
  if (!mg) return { ok: false as const, msg: 'Magia desconhecida.' };
  const pode = podeConjurar(c, mg, slot);
  if (!pode.ok) return pode;
  c.espacosUsados[slot - 1]++;
  if (c.emCombate) { if (mg.t === 'ação') c.turno.acao = true; else { c.turno.bonus = true; c.turno.magiaBonus = true; } c.turno.magia = true; }
  c.trocaLiberada = false;
  let aviso = '';
  if (mg.c) {
    if (c.concentracao && c.concentracao !== mg.n) aviso = `Você parou de se concentrar em ${c.concentracao} (só dá para manter uma magia de concentração).`;
    encerrarConc(c);
    c.concentracao = mg.n;
    const n = rodadasDe(mg.d);
    if (c.emCombate) c.concFim = n ? c.rodada + n : null;
  }
  if (mg.smite) c.smitePend = { n: mg.n, slot };
  return { ok: true as const, msg: `${mg.n} conjurada com espaço de ${slot}°.`, aviso };
};

// ---------- economia do turno ----------
export const turnoVazio = () => ({ acao: false, bonus: false, reacao: false, objeto: false, mov: 0, disparada: false, ataquesRest: 0, atacou: false, armasUsadas: [], atqBonus: null, magia: false, magiaBonus: false, morte: false, esquiva: false, ultimo: null });
export const iniciarCombate = (c: Personagem) => { c.emCombate = true; c.rodada = 0; c.trocaLiberada = false; return novoTurno(c); };
export const encerrarCombate = (c: Personagem) => { c.emCombate = false; c.turno = turnoVazio(); c.concFim = null; c.armaSagFim = null; c.votoFim = null; };
/** 1 rodada = 6 segundos (a vez de todos): "1 min" = 10, "10 min" = 100, "1 hora" = 600. null: instantânea ou dias */
export const rodadasDe = (d: string) => { const m = /^(\d+) (rodada|min|hora)/.exec(d); return m ? +m[1] * { rodada: 1, min: 10, hora: 600 }[m[2] as 'rodada' | 'min' | 'hora'] : null; };
/** rodadas em tempo de jogo: 9 → "54 s", 15 → "1 min 30 s" */
export const tempoDe = (n: number) => { const s = n * 6; return [Math.floor(s / 3600) && `${Math.floor(s / 3600)} h`, Math.floor(s % 3600 / 60) && `${Math.floor(s % 3600 / 60)} min`, s % 60 && `${s % 60} s`].filter(Boolean).join(' ') || '0 s'; };
export const novoTurno = (c: Personagem) => {
  const msgs = [];
  c.turno = turnoVazio(); // ação, ação bônus, movimento e reação voltam no início do seu turno
  c.rodada = (c.rodada || 0) + 1;
  // o efeito acaba no início do seu turno, N rodadas depois de começar
  if (c.concFim && c.rodada >= c.concFim) { msgs.push(`${c.concentracao} acabou (durou o tempo máximo).`); encerrarConc(c); }
  if (c.armaSagFim && c.rodada >= c.armaSagFim) { c.armaSag = false; c.armaSagFim = null; msgs.push('Arma Sagrada acabou (1 minuto).'); }
  if (c.votoFim && c.rodada >= c.votoFim) { c.voto = false; c.votoFim = null; msgs.push('Voto de Inimizade acabou (1 minuto).'); }
  return msgs;
};
const MSG = { acao: 'Você já usou sua ação neste turno.', bonus: 'Você já usou sua ação bônus neste turno.', reacao: 'Você já usou sua reação (ela volta no início do seu próximo turno).' };
export const gastar = (c: Personagem, tipo?: TipoAcao | null) => {
  if (incapacitado(c)) return { ok: false as const, msg: motivoIncap(c) };
  if (!c.emCombate || !tipo) return { ok: true as const };
  if (c.turno[tipo]) return { ok: false as const, msg: MSG[tipo] };
  c.turno[tipo] = true;
  return { ok: true as const };
};
export const verificar = (c: Personagem, tipo?: TipoAcao | null) => {
  if (incapacitado(c)) return { ok: false as const, msg: motivoIncap(c) };
  if (!c.emCombate || !tipo) return { ok: true as const };
  return c.turno[tipo] ? { ok: false as const, msg: MSG[tipo] } : { ok: true as const };
};

// origem: 'acao' | 'bonus' | 'reacao'
export const podeAtacar = (c: Personagem, origem: string) => {
  if (incapacitado(c)) return { ok: false as const, msg: motivoIncap(c) };
  if (!c.emCombate) return { ok: true as const };
  const t = c.turno;
  if (origem === 'acao') {
    if (t.ataquesRest > 0) return { ok: true as const };
    if (t.atacou) return { ok: false as const, msg: `Você já fez ${ataques(c) > 1 ? 'os ' + ataques(c) + ' ataques' : 'o ataque'} da sua ação Atacar.` };
    if (t.acao) return { ok: false as const, msg: MSG.acao };
    return { ok: true as const };
  }
  if (origem === 'bonus') return t.atqBonus && !t.atqBonus.feito ? { ok: true as const } : { ok: false as const, msg: 'Você não tem um ataque bônus liberado.' };
  return t.reacao ? { ok: false as const, msg: MSG.reacao } : { ok: true as const };
};
export const iniciarAtaque = (c: Personagem, origem: string, item: Item | null) => {
  const p = podeAtacar(c, origem);
  if (!p.ok) return p;
  if (c.emCombate) {
    const t = c.turno;
    if (origem === 'acao') {
      if (t.ataquesRest > 0) t.ataquesRest--; else { t.acao = true; t.atacou = true; t.ataquesRest = ataques(c) - 1; }
      if (item) t.armasUsadas.push(item.ref);
    } else if (origem === 'bonus') t.atqBonus!.feito = true;
    else t.reacao = true;
  }
  return { ok: true as const };
};
export const registrarAtaque = (c: Personagem, item: Item | null, origem: string, res: { crit?: boolean; falha?: boolean }, opts: { bonusTipo?: string | null; mag?: boolean; marcado?: boolean } = {}) => {
  const W = item ? arma(item.ref) : null;
  c.turno.ultimo = { id: item ? item.id : 'des', melee: !W || !!W.c, arma: !!W, acertou: res.crit ? true : res.falha ? false : null, crit: !!res.crit, dano: false, smite: false, origem, bonusTipo: opts.bonusTipo || null, mag: !!opts.mag, marcado: !!opts.marcado };
};
export const marcarResultado = (c: Personagem, acertou: boolean, crit = false) => { const u = c.turno.ultimo; if (!u) return; u.acertou = acertou; u.crit = acertou && crit; };

export const podeDano = (c: Personagem) => {
  const u = c.turno.ultimo;
  if (!u) return { ok: false as const, msg: 'Faça um ataque primeiro.' };
  if (u.acertou === null) return { ok: false as const, msg: 'Diga se o ataque acertou (o Mestre confirma pela CA do alvo).' };
  if (!u.acertou) return { ok: false as const, msg: 'O ataque errou: não há dano.' };
  if (u.dano) return { ok: false as const, msg: 'O dano deste acerto já foi rolado.' };
  return { ok: true as const };
};
export const podeSmite = (c: Personagem) => {
  if (c.nivel < 2) return { ok: false as const, msg: 'Destruição Divina chega no nível 2.' };
  const u = c.turno.ultimo;
  if (!u || !u.acertou) return { ok: false as const, msg: 'Só depois de acertar um ataque.' };
  if (!u.arma || !u.melee) return { ok: false as const, msg: 'Só funciona com ataque corpo a corpo com arma (não vale à distância nem desarmado).' };
  if (u.smite) return { ok: false as const, msg: 'Você já usou Destruição Divina neste acerto (é uma por acerto).' };
  if (!espacosMax(c).some((m, i) => m - c.espacosUsados[i] > 0)) return { ok: false as const, msg: 'Você não tem espaços de magia livres.' };
  return { ok: true as const };
};
export const smite = (c: Personagem, slot: number, mau: boolean, rng = Math.random) => {
  const p = podeSmite(c);
  if (!p.ok) return p;
  const mx = espacosMax(c)[slot - 1];
  if (!mx || c.espacosUsados[slot - 1] >= mx) return { ok: false as const, msg: `Sem espaço de ${slot}° nível livre.` };
  c.espacosUsados[slot - 1]++; c.turno.ultimo!.smite = true;
  const n = smiteDados(slot, mau), crit = c.turno.ultimo!.crit;
  const r = rolar(n + 'd8', rng, crit);
  return { ok: true as const, total: r.total, rolls: r.partes[0]!.rolls, n: crit ? n * 2 : n, crit };
};

// libera um ataque com ação bônus (talentos / duas armas)
export const opcoesAtaqueBonus = (c: Personagem) => {
  const t = c.turno, out: { tipo: string; nome: string; ok: boolean; req: string }[] = [];
  if (!c.emCombate) return out;
  const u = t.ultimo;
  if (tem(c, 'mag')) out.push({ tipo: 'mag', nome: 'Ataque bônus (Mestre de Armas Grandes)', ok: !!(u && u.crit && u.melee && u.arma) || !!t.derrubou, req: 'Só depois de um crítico corpo a corpo ou de derrubar uma criatura a 0 PV neste turno.' });
  if (tem(c, 'haste')) out.push({ tipo: 'haste', nome: 'Ataque com a outra ponta (Maestria em Arma de Haste)', ok: t.armasUsadas.some(r => !!r && ['Glaive', 'Alabarda', 'Bordão'].includes(r)), req: 'Só depois de usar a ação Atacar com glaive, alabarda ou bordão.' });
  const leves = equipados(c, 'arma').filter(i => { const W = arma(i.ref); return W && W.c && (W.leve || tem(c, 'ambidestro')); });
  if (leves.length >= 2) out.push({ tipo: 'duas', nome: 'Atacar com a segunda arma (duas armas)', ok: t.armasUsadas.some(r => leves.some(i => i.ref === r)), req: 'Só depois de atacar (ação Atacar) com uma arma leve, segurando outra arma leve na outra mão.' });
  return out;
};
export const liberarAtaqueBonus = (c: Personagem, tipo: string) => {
  const o = opcoesAtaqueBonus(c).find(x => x.tipo === tipo);
  if (!o) return { ok: false as const, msg: 'Opção indisponível.' };
  if (!o.ok) return { ok: false as const, msg: o.req };
  const g = gastar(c, 'bonus');
  if (!g.ok) return g;
  c.turno.atqBonus = { tipo, feito: false };
  return { ok: true as const };
};

// ---------- movimento ----------
export const movMax = (c: Personagem) => desloc(c) * (c.turno.disparada ? 2 : 1);
export const mover = (c: Personagem, metros: number, dificil = false) => {
  if (!c.emCombate) return { ok: true as const, custo: 0 };
  const caido = c.condicoes.includes('Caído');
  const custo = metros * (1 + (caido ? 1 : 0) + (dificil ? 1 : 0));
  if (desloc(c) === 0) return { ok: false as const, msg: 'Seu deslocamento é 0 agora: ' + deslocPartes(c).notas.join(' ') };
  if (c.turno.mov + custo > movMax(c)) return { ok: false as const, msg: `Isso custaria ${custo} m e você só tem ${movMax(c) - c.turno.mov} m de movimento.` };
  c.turno.mov += custo;
  return { ok: true as const, custo };
};
export const levantar = (c: Personagem) => {
  if (!c.condicoes.includes('Caído')) return { ok: false as const, msg: 'Você não está caído.' };
  const custo = desloc(c) / 2;
  if (c.emCombate) {
    if (desloc(c) === 0) return { ok: false as const, msg: 'Com deslocamento 0 você não consegue se levantar.' };
    if (c.turno.mov + custo > movMax(c)) return { ok: false as const, msg: `Levantar custa metade do deslocamento (${custo} m) e você não tem movimento suficiente.` };
    c.turno.mov += custo;
  }
  c.condicoes = c.condicoes.filter(x => x !== 'Caído');
  return { ok: true as const, custo };
};

// ---------- PV ----------
export const dano = (c: Personagem, n: number) => {
  let resto = n;
  if (c.pvTemp > 0) { const t = Math.min(c.pvTemp, resto); c.pvTemp -= t; resto -= t; }
  const antes = c.pvAtual;
  c.pvAtual = Math.max(0, c.pvAtual - resto);
  const info: { sofrido: number; cdConc: number; caiu?: boolean; mortoInstantaneo?: boolean; perdeuConc?: string; falhaMorte?: boolean } = { sofrido: resto, cdConc: c.concentracao && resto > 0 && c.pvAtual > 0 ? Math.max(10, Math.floor(resto / 2)) : 0 };
  if (antes > 0 && c.pvAtual === 0) {
    info.caiu = true;
    if (resto - antes >= maxPV(c)) info.mortoInstantaneo = true;
    if (c.concentracao) { info.perdeuConc = c.concentracao; encerrarConc(c); }
  }
  if (antes === 0 && resto > 0) { c.morte.f = Math.min(3, c.morte.f + 1); info.falhaMorte = true; }
  return info;
};
export const cdConcPartes = (dano: number): Partes => ({ total: Math.max(10, Math.floor(dano / 2)), partes: [['Mínimo da regra', 10], [`Metade do dano (${dano} ÷ 2, para baixo)`, Math.floor(dano / 2)]], notas: ['A CD é o maior dos dois números. Se sofrer dano de várias fontes, faz um teste para cada.'] });
export const cura = (c: Personagem, n: number) => {
  if (morto(c)) return;
  c.pvAtual = Math.min(maxPV(c), c.pvAtual + n);
  if (n > 0) c.morte = { s: 0, f: 0 };
};
export const testeMorte = (c: Personagem, rng = Math.random) => {
  if (c.pvAtual > 0) return { ok: false as const, msg: 'Você não está a 0 PV.' };
  if (morto(c)) return { ok: false as const, msg: 'Você já morreu.' };
  if (c.morte.s >= 3) return { ok: false as const, msg: 'Você está estável: não precisa mais rolar.' };
  if (c.emCombate && c.turno.morte) return { ok: false as const, msg: 'O teste contra a morte é feito uma vez, no início de cada um dos seus turnos.' };
  if (c.emCombate) c.turno.morte = true;
  const d = 1 + Math.floor(rng() * 20);
  let res;
  if (d === 20) { c.pvAtual = 1; c.morte = { s: 0, f: 0 }; res = 'vinte'; }
  else if (d === 1) { c.morte.f = Math.min(3, c.morte.f + 2); res = 'um'; }
  else if (d >= 10) { c.morte.s++; res = 'sucesso'; }
  else { c.morte.f++; res = 'falha'; }
  return { ok: true as const, d, res };
};

// ---------- descanso ----------
export const descansoCurto = (c: Personagem) => {
  if (c.emCombate) return { ok: false as const, msg: 'Não dá para descansar durante o combate. Encerre o combate primeiro.' };
  c.usos.canalizar = 0;
  (c.contadores || []).forEach(x => { if (x.rec === 'curto') x.usado = 0; });
  return { ok: true as const };
};
export const gastarDV = (c: Personagem, rng = Math.random) => {
  if (c.emCombate) return { ok: false as const, msg: 'Dados de Vida só são gastos durante um descanso curto.' };
  if (c.dvGastos >= c.nivel) return { ok: false as const, msg: 'Você não tem Dados de Vida sobrando (voltam metade no descanso longo).' };
  if (c.pvAtual >= maxPV(c)) return { ok: false as const, msg: 'Seus PV já estão no máximo.' };
  const r = 1 + Math.floor(rng() * 10), g = Math.max(0, r + m_(c, 'con'));
  c.dvGastos++; cura(c, g);
  return { ok: true as const, rolagem: r, cura: g };
};
export const descansoLongo = (c: Personagem) => {
  if (c.emCombate) return { ok: false as const, msg: 'Não dá para descansar durante o combate. Encerre o combate primeiro.' };
  if (morto(c)) return { ok: false as const, msg: 'Personagens mortos não descansam. Só magia (como Revivificar) traz de volta.' };
  if (c.pvAtual === 0) return { ok: false as const, msg: 'Regra: você precisa ter pelo menos 1 PV no início do descanso longo para receber os benefícios. Peça a um aliado para curar ou estabilizar você.' };
  c.exaustao = Math.max(0, c.exaustao - 1);
  c.pvAtual = maxPV(c); c.pvTemp = 0; c.morte = { s: 0, f: 0 };
  c.espacosUsados = [0, 0, 0, 0, 0];
  c.usos = { sentido: 0, cura: 0, canalizar: 0, toque: 0, capstone: 0, sentinela: 0 };
  c.dvGastos = Math.max(0, c.dvGastos - Math.max(1, Math.floor(c.nivel / 2)));
  encerrarConc(c); c.armaSag = false; c.voto = false; c.votoFim = null;
  c.trocaLiberada = c.nivel >= 2;
  (c.contadores || []).forEach(x => { x.usado = 0; });
  return { ok: true as const };
};

// ---------- recursos de classe ----------
// k = recurso; tipo = 'acao' | 'bonus' | 'reacao'
export const usarRecurso = (c: Personagem, k: string, tipo?: TipoAcao | null) => {
  if (usosMax(c, k) - (c.usos[k] || 0) <= 0) return { ok: false as const, msg: 'Sem usos restantes (veja na aba Habilidades quando voltam).' };
  const g = verificar(c, tipo);
  if (!g.ok) return g;
  gastar(c, tipo);
  c.usos[k]++;
  return { ok: true as const };
};
export const curaPelasMaos = (c: Personagem, pts: number, emSi: boolean, limpar: boolean) => {
  const rest = poco(c) - c.usos.cura;
  const custo = limpar ? 5 : pts;
  if (!(custo > 0)) return { ok: false as const, msg: 'Diga quantos pontos gastar.' };
  if (custo > rest) return { ok: false as const, msg: `Seu poço só tem ${rest} ponto(s).` };
  const g = verificar(c, 'acao');
  if (!g.ok) return g;
  gastar(c, 'acao');
  c.usos.cura += custo;
  if (emSi && !limpar) cura(c, pts);
  return { ok: true as const, rest: rest - custo };
};
export const acaoGenerica = (c: Personagem, id: string) => {
  const g = gastar(c, 'acao');
  if (!g.ok) return g;
  if (id === 'disparada') c.turno.disparada = true;
  if (id === 'esquivar') c.turno.esquiva = true;
  return { ok: true as const };
};

// ---------- características por nível ----------
export const caracteristicas = (c: Personagem) => {
  const out = D.classe.filter(f => f.nv <= c.nivel).map(f => ({ ...f, fonte: 'Paladino' }));
  if (c.nivel >= 3) out.push({ nv: 3, id: 'canalizar', nome: D.canalizar.nome, tipo: 'acao', desc: D.canalizar.desc, rec: 'canalizar', fonte: 'Paladino' });
  const J = c.juramento && D.juramentos[c.juramento];
  if (J) J.feats.filter(f => f.nv <= c.nivel).forEach(f => out.push({ ...f, fonte: J.nome }));
  return out;
};
export const futuras = (c: Personagem) => {
  const out = D.classe.filter(f => f.nv > c.nivel).map(f => ({ ...f, fonte: 'Paladino' }));
  const J = c.juramento && D.juramentos[c.juramento];
  if (J) J.feats.filter(f => f.nv > c.nivel).forEach(f => out.push({ ...f, fonte: J.nome }));
  return out.sort((a, b) => a.nv - b.nv);
};

// ---------- talentos ----------
export const talentoOk = (c: Personagem, t: Talento) => {
  const atr = c.atr as Record<string, number>;
  if (c.talentos.includes(t.id) && t.id !== 'adepto-elem') return false;
  const p = t.pre || {};
  if (p.conj && c.nivel < 2) return false;
  if (p.intsab && Math.max(c.atr.int, c.atr.sab) < p.intsab) return false;
  if (t.asi && t.asi.every(a => c.atr[a] >= 20)) return false;
  return !['for', 'des', 'car'].some(a => p[a] && atr[a]! < p[a]!);
};
export const preTexto = (t: Talento) => {
  const p = t.pre; if (!p) return '';
  const r = [];
  if (p.conj) r.push('conjurar magia'); if (p.intsab) r.push('Int ou Sab ' + p.intsab);
  ['for', 'des', 'car'].forEach(a => { if (p[a]) r.push(nomeAttr(a) + ' ' + p[a]); });
  return r.join(', ');
};

// ---------- subir de nível ----------
export const previa = (c: Personagem, novoNivel: number, juramentoEscolhido?: string | null) => {
  const novo = { ...c, nivel: novoNivel, juramento: juramentoEscolhido || c.juramento };
  const feats = D.classe.filter(f => f.nv === novoNivel).map(f => ({ ...f, fonte: 'Paladino' }));
  if (novoNivel === 3) feats.push({ nv: 3, nome: D.canalizar.nome, tipo: 'acao', desc: D.canalizar.desc, fonte: 'Paladino' });
  const J = novo.juramento && D.juramentos[novo.juramento];
  if (J) J.feats.filter(f => f.nv === novoNivel).forEach(f => feats.push({ ...f, fonte: J.nome }));
  const oldSlots = D.espacos[c.nivel] || [], newSlots = D.espacos[novoNivel] || [];
  const magiasJur = J ? (J.magias[novoNivel] || []) : [];
  return {
    feats, magiasJur, slotsAntes: oldSlots, slotsDepois: newSlots,
    asi: D.nivelASI.includes(novoNivel), estilo: novoNivel === 2, juramento: novoNivel === 3,
    prepAntes: preparadasMax(c), prepDepois: preparadasMax(novo), prof: prof(novoNivel),
    novasListas: newSlots.length > oldSlots.length ? newSlots.length : 0,
  };
};
export interface EscolhasNivel {
  juramento?: string | null; estilo?: string | null; hp: number;
  asi?: { tipo: 'atr' | 'talento'; a?: Attr; b?: Attr | null; id?: string; attr?: Attr | null };
}
export const subirNivel = (c: Personagem, e: EscolhasNivel) => {
  const nv = c.nivel + 1;
  if (nv > 20) return { ok: false as const, msg: 'Nível máximo.' };
  if (c.emCombate) return { ok: false as const, msg: 'Não dá para subir de nível no meio do combate. Encerre o combate primeiro.' };
  if (morto(c)) return { ok: false as const, msg: 'Personagem morto não sobe de nível.' };
  const p = previa(c, nv, e.juramento);
  if (p.estilo && !D.estilos[e.estilo ?? '']) return { ok: false as const, msg: 'Escolha um Estilo de Luta.' };
  if (p.juramento && !D.juramentos[e.juramento ?? '']) return { ok: false as const, msg: 'Escolha um Juramento.' };
  if (!(e.hp >= 1 && e.hp <= 10)) return { ok: false as const, msg: 'PV do nível precisa ser de 1 a 10 (d10) ou o valor fixo 6.' };
  if (p.asi) {
    if (!e.asi) return { ok: false as const, msg: 'Escolha um aumento de atributo ou um talento.' };
    if (e.asi.tipo === 'atr') {
      if (!e.asi.a) return { ok: false as const, msg: 'Escolha o atributo.' };
      if (e.asi.b && e.asi.a === e.asi.b) return { ok: false as const, msg: 'Escolha dois atributos diferentes.' };
      const pts: [Attr, number][] = e.asi.b ? [[e.asi.a, 1], [e.asi.b, 1]] : [[e.asi.a, 2]];
      for (const [a, n] of pts) if (c.atr[a] + n > 20) return { ok: false as const, msg: `${nomeAttr(a)} não pode passar de 20 (está em ${c.atr[a]}).` };
      pts.forEach(([a, n]) => { c.atr[a] += n; });
    } else {
      const asi = e.asi, t = D.talentos.find(x => x.id === asi.id);
      if (!t) return { ok: false as const, msg: 'Talento inválido.' };
      if (!talentoOk(c, t)) return { ok: false as const, msg: `Você não cumpre o pré-requisito de ${t.nome}${t.pre ? ' (' + preTexto(t) + ')' : ''} ou já tem esse talento.` };
      if (t.asi) {
        const a: Attr = asi.attr || t.asi[0]!;
        if (!t.asi.includes(a)) return { ok: false as const, msg: 'Atributo inválido para este talento.' };
        if (c.atr[a] + 1 > 20) return { ok: false as const, msg: `${nomeAttr(a)} já está em 20.` };
        c.atr[a] += 1;
        if (t.id === 'resiliente') { c.salvaExtra = c.salvaExtra || []; c.salvaExtra.push(a); }
      }
      c.talentos.push(t.id);
      if (t.rec2) c.contadores.push({ ...t.rec2, usado: 0 });
    }
  }
  if (p.estilo) c.estilo = e.estilo ?? null;
  if (p.juramento) c.juramento = e.juramento ?? null;
  const maxAntes = maxPV(c);
  c.nivel = nv;
  c.hpGanhos.push(e.hp);
  c.pvAtual = Math.min(maxPV(c), c.pvAtual + (maxPV(c) - maxAntes));
  c.preparadas = c.preparadas.filter(n => !magiasJuramento(c).includes(n));
  while (c.espacosUsados.length < 5) c.espacosUsados.push(0);
  return { ok: true as const, msg: `Você agora é nível ${nv}!` };
};

// ---------- criação ----------
export interface NovoPersonagem {
  nome?: string; racaId: string; antId: string; base: Record<Attr, number>; livres?: Attr[]; periciasClasse: string[];
  periciasExtras?: string[]; talentoId?: string | null; talentoAttr?: Attr | null;
  equip?: { nome: string; tipo?: string; qtd?: number; ref?: string | null; eq?: boolean }[];
}
export const novoPersonagem = (o: NovoPersonagem): Personagem => {
  const raca = D.racas.find(r => r.id === o.racaId)!;
  const atr = { ...o.base };
  (Object.entries(raca.bonus) as [Attr, number][]).forEach(([a, n]) => { atr[a] += n; });
  (o.livres || []).forEach(a => { atr[a] += 1; });
  const ant = D.antecedentes.find(a => a.id === o.antId)!;
  const pericias = [...new Set([...o.periciasClasse, ...ant.per, ...(raca.pericias || []), ...(o.periciasExtras || [])])];
  const c: Personagem = {
    v: 2, nome: o.nome || 'Paladino', racaId: o.racaId, antId: o.antId, nivel: 1, xp: 0, atr, pericias, salvaExtra: [],
    estilo: null, juramento: null, talentos: [], hpGanhos: [], pvAtual: 0, pvTemp: 0, dvGastos: 0, morte: { s: 0, f: 0 }, exaustao: 0,
    espacosUsados: [0, 0, 0, 0, 0], usos: { sentido: 0, cura: 0, canalizar: 0, toque: 0, capstone: 0, sentinela: 0 },
    preparadas: [], concentracao: null, concFim: null, smitePend: null, inv: [], po: ant.po, condicoes: [], contadores: [],
    turno: turnoVazio(), emCombate: false, rodada: 0, armaSag: false, armaSagFim: null, voto: false, votoFim: null, trocaLiberada: false, idSeq: 1,
  };
  (raca.rec || []).forEach(x => c.contadores.push({ ...x, usado: 0 }));
  if (o.talentoId) {
    const t = D.talentos.find(x => x.id === o.talentoId)!;
    c.talentos.push(t.id);
    if (t.asi) { const a: Attr = o.talentoAttr || t.asi[0]!; c.atr[a] += 1; if (t.id === 'resiliente') c.salvaExtra.push(a); }
    if (t.rec2) c.contadores.push({ ...t.rec2, usado: 0 });
  }
  (o.equip || []).forEach(e => addItem(c, e));
  ant.itens.forEach(n => addItem(c, { nome: n, tipo: 'item' }));
  c.pvAtual = maxPV(c);
  return c;
};

export const addItem = (c: Personagem, it: { nome: string; tipo?: string; qtd?: number; ref?: string | null; eq?: boolean; valor?: number; nota?: string }): Item => {
  const ex = c.inv.find(x => x.tipo === (it.tipo || 'item') && x.nome === it.nome && !x.eq && x.valor === it.valor && x.nota === it.nota);
  if (ex && it.tipo !== 'armadura' && it.tipo !== 'escudo') { ex.qtd += it.qtd || 1; return ex; }
  const novo: Item = { id: c.idSeq++, nome: it.nome, qtd: it.qtd || 1, tipo: (it.tipo || 'item') as Item['tipo'], ref: it.ref || null, eq: false, duasMaos: false };
  if (it.valor) novo.valor = it.valor;
  if (it.nota) novo.nota = it.nota;
  c.inv.push(novo);
  if (it.eq) equipar(c, novo.id, true);
  return novo;
};

// Equipar respeitando: 1 armadura, 1 escudo, no máximo 2 mãos; em combate, custo de ação/interação
export const equipar = (c: Personagem, id: number, criando = false) => {
  const it = c.inv.find(i => i.id === id);
  if (!it || !['arma', 'armadura', 'escudo'].includes(it.tipo)) return { ok: false as const, msg: 'Esse item não se equipa.' };
  const tirando = it.eq;
  if (!tirando && it.tipo !== 'armadura') {
    const livres = 2 - maosUsadas(c);
    if (maosItem(it) > livres) {
      const ocup = c.inv.filter(i => i.eq && (i.tipo === 'arma' || i.tipo === 'escudo')).map(i => i.nome).join(' e ');
      return { ok: false as const, msg: `Suas mãos estão ocupadas (${ocup}). ${it.nome} precisa de ${maosItem(it)} mão(s). Guarde algo primeiro.` };
    }
  }
  if (!criando && c.emCombate) {
    if (it.tipo === 'armadura') return { ok: false as const, msg: 'Vestir ou tirar armadura leva minutos (pesada: 10 para vestir, 5 para tirar). Não dá durante o combate.' };
    if (it.tipo === 'escudo') { const g = gastar(c, 'acao'); if (!g.ok) return { ok: false as const, msg: 'Pegar ou largar o escudo custa 1 ação. ' + g.msg }; }
    if (it.tipo === 'arma') {
      if (!c.turno.objeto) c.turno.objeto = true;
      else { const g = gastar(c, 'acao'); if (!g.ok) return { ok: false as const, msg: 'Você já usou a interação grátis com objeto deste turno, e sacar outra arma custaria a ação Usar um Objeto. ' + g.msg }; }
    }
  }
  if (it.tipo === 'armadura' && !tirando) c.inv.forEach(i => { if (i.tipo === 'armadura') i.eq = false; });
  it.eq = !tirando;
  if (tirando) it.duasMaos = false;
  return { ok: true as const, msg: `${it.nome} ${tirando ? 'guardado' : 'equipado'}.` };
};
export const trocarMaos = (c: Personagem, id: number) => {
  const it = c.inv.find(i => i.id === id), W = it && arma(it.ref);
  if (!W || !W.vers) return { ok: false as const, msg: 'Só armas versáteis podem ser usadas com 1 ou 2 mãos.' };
  if (!it.duasMaos && 2 - maosUsadas(c) < 1) return { ok: false as const, msg: 'Para usar com 2 mãos, a outra mão precisa estar livre (guarde o escudo ou a outra arma).' };
  it.duasMaos = !it.duasMaos;
  return { ok: true as const };
};

// apelidos internos para nomes que colidem com variáveis locais
const m_ = m, raca_ = raca;
