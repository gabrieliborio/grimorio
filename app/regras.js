// Lógica de regras do Paladino (sem interface). Depende de D (dados.js) e M (magias.js).
// C = o personagem (objeto simples, salvo em JSON).
// Cada número importante tem uma função "...Partes" que devolve a conta detalhada {total, partes:[[rótulo, valor]], notas}.
const R = {};

R.mod = v => Math.floor((v - 10) / 2);
R.sinal = n => (n >= 0 ? '+' : '') + n;
R.prof = n => (n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : 6);
R.raca = c => D.racas.find(r => r.id === c.racaId) || D.racas[0];
R.ant = c => D.antecedentes.find(a => a.id === c.antId) || D.antecedentes[0];
R.m = (c, a) => R.mod(c.atr[a]);
R.tem = (c, id) => c.talentos.includes(id);
R.nomeAttr = a => D.attrs.find(x => x[0] === a)[1];
const soma = ps => ps.reduce((s, p) => s + (typeof p[1] === 'number' ? p[1] : 0), 0);

// ---------- condições ----------
R.INCAP = ['Atordoado', 'Incapacitado', 'Inconsciente', 'Paralisado', 'Petrificado'];
R.SEM_MOV = ['Agarrado', 'Impedido', 'Atordoado', 'Paralisado', 'Inconsciente', 'Petrificado'];
R.FALHA_FOR_DES = ['Atordoado', 'Paralisado', 'Inconsciente', 'Petrificado'];
R.morto = c => c.morte.f >= 3;
R.incapacitado = c => c.pvAtual === 0 || c.condicoes.some(x => R.INCAP.includes(x));
R.motivoIncap = c => (R.morto(c) ? 'Você morreu.' : c.pvAtual === 0 ? 'Você está com 0 PV (inconsciente): não pode agir.' : 'Você está ' + c.condicoes.find(x => R.INCAP.includes(x)).toLowerCase() + ': não pode fazer ações nem reações.');
R.desvAtaque = c => {
  const r = c.condicoes.filter(x => ['Envenenado', 'Caído', 'Cego', 'Impedido', 'Amedrontado'].includes(x));
  if (c.exaustao >= 3) r.push('Exaustão 3+');
  return r;
};
R.vantAtaque = c => c.condicoes.filter(x => x === 'Invisível');
R.desvTeste = c => {
  const r = c.condicoes.filter(x => ['Envenenado', 'Amedrontado'].includes(x));
  if (c.exaustao >= 1) r.push('Exaustão 1+');
  return r;
};

// ---------- pontos de vida ----------
R.pvPartes = c => {
  const n = c.nivel, con = R.m(c, 'con');
  const partes = [['Nível 1: valor máximo do d10', 10]];
  if (c.hpGanhos.length) partes.push([`Níveis 2 a ${n}: d10 rolado ou 6 fixo (${c.hpGanhos.join(' + ')})`, soma(c.hpGanhos.map(x => ['', x]))]);
  partes.push([`Constituição ${R.sinal(con)} × ${n} nível(is)`, con * n]);
  if (R.tem(c, 'robusto')) partes.push([`Talento Robusto: +2 × ${n}`, 2 * n]);
  if (R.raca(c).pv) partes.push([`Tenacidade Anã: +1 × ${n}`, n]);
  let total = Math.max(1, soma(partes));
  const notas = [];
  if (c.exaustao >= 4) { total = Math.floor(total / 2); notas.push('Exaustão nível 4+: seu máximo de PV cai pela metade.'); }
  return { total, partes, notas };
};
R.maxPV = c => R.pvPartes(c).total;

// ---------- números derivados ----------
R.espacosMax = c => (D.espacos[c.nivel] || []).slice();
R.maiorEspaco = c => R.espacosMax(c).length;
R.prepPartes = c => {
  if (c.nivel < 2) return { total: 0, partes: [['Paladino nível 1 ainda não conjura', 0]], notas: [] };
  const car = R.m(c, 'car'), meio = Math.floor(c.nivel / 2), t = car + meio;
  return { total: Math.max(1, t), partes: [['Modificador de Carisma', car], [`Metade do nível de paladino (${c.nivel} ÷ 2, para baixo)`, meio]], notas: t < 1 ? ['Mínimo de 1 magia.'] : [] };
};
R.preparadasMax = c => R.prepPartes(c).total;
R.cdPartes = c => ({ total: 8 + R.prof(c.nivel) + R.m(c, 'car'), partes: [['Base fixa', 8], ['Bônus de proficiência', R.prof(c.nivel)], ['Modificador de Carisma', R.m(c, 'car')]], notas: [] });
R.cd = c => R.cdPartes(c).total;
R.poco = c => 5 * c.nivel;
R.ataques = c => (c.nivel >= 5 ? 2 : 1);
R.aura = c => (c.nivel >= 6 ? { bonus: Math.max(1, R.m(c, 'car')), alcance: c.nivel >= 18 ? 9 : 3 } : null);
R.iniPartes = c => {
  const p = [['Modificador de Destreza', R.m(c, 'des')]];
  if (R.tem(c, 'alerta')) p.push(['Talento Alerta', 5]);
  return { total: soma(p), partes: p, notas: [] };
};
R.iniciativa = c => R.iniPartes(c).total;
R.usosMax = (c, k) => ({
  sentido: Math.max(0, 1 + R.m(c, 'car')), toque: Math.max(1, R.m(c, 'car')),
  canalizar: 1, capstone: 1, sentinela: 1,
})[k] || 0;

R.salvaProf = (c, a) => a === 'sab' || a === 'car' || (c.salvaExtra || []).includes(a);
R.salvaPartes = (c, a) => {
  const p = [['Modificador de ' + R.nomeAttr(a), R.m(c, a)]];
  if (R.salvaProf(c, a)) p.push(['Proficiência (você é treinado neste teste)', R.prof(c.nivel)]);
  const au = R.aura(c);
  if (au && !R.incapacitado(c)) p.push(['Aura de Proteção (vale para você também)', au.bonus]);
  const notas = [];
  if (['for', 'des'].includes(a)) { const f = c.condicoes.find(x => R.FALHA_FOR_DES.includes(x)); if (f) notas.push(`${f}: você falha automaticamente neste teste.`); }
  if (a === 'des' && c.condicoes.includes('Impedido')) notas.push('Impedido: desvantagem neste teste.');
  if (c.exaustao >= 3) notas.push('Exaustão 3+: desvantagem em testes de resistência.');
  return { total: soma(p), partes: p, notas };
};
R.salva = (c, a) => R.salvaPartes(c, a).total;
R.periciaPartes = (c, id) => {
  const per = D.pericias.find(x => x[0] === id);
  const p = [['Modificador de ' + R.nomeAttr(per[2]), R.m(c, per[2])]];
  if (c.pericias.includes(id)) p.push(['Proficiência (você é treinado)', R.prof(c.nivel)]);
  const notas = R.desvTeste(c).map(x => x + ': desvantagem em testes de habilidade.');
  if (id === 'furtividade') { const a = R.equipados(c, 'armadura')[0]; if (a && R.armadura(a.ref).furt) notas.push(`${a.nome}: desvantagem em Furtividade.`); }
  return { total: soma(p), partes: p, notas };
};
R.periciaBonus = (c, id) => R.periciaPartes(c, id).total;
R.passiva = (c, id) => 10 + R.periciaBonus(c, id);

// ---------- equipamento ----------
R.arma = ref => D.armas.find(a => a.n === ref);
R.armadura = ref => D.armaduras.find(a => a.n === ref);
R.equipados = (c, tipo) => c.inv.filter(i => i.eq && i.tipo === tipo);
R.maosItem = i => { if (i.tipo === 'escudo') return 1; const W = R.arma(i.ref); return W ? (W.duas || i.duasMaos ? 2 : 1) : 0; };
R.maosUsadas = c => c.inv.filter(i => i.eq && (i.tipo === 'arma' || i.tipo === 'escudo')).reduce((s, i) => s + R.maosItem(i), 0);

R.caPartes = c => {
  const arm = R.equipados(c, 'armadura')[0], esc = R.equipados(c, 'escudo').length > 0, des = R.m(c, 'des');
  const p = [], notas = [];
  let nome = 'sem armadura';
  if (arm) {
    const A = R.armadura(arm.ref);
    nome = A.n;
    p.push([`Armadura: ${A.n} (${A.cat})`, A.ca]);
    if (A.des === 'full') p.push(['Modificador de Destreza (armadura leve soma inteiro)', des]);
    if (A.des === 'max2') p.push(['Modificador de Destreza (armadura média: no máximo +2)', Math.min(2, des)]);
    if (A.des === 'none') notas.push('Armadura pesada não soma Destreza (nem tira, se for negativa).');
    if (A.forca && c.atr.for < A.forca && !R.raca(c).id.startsWith('anao')) notas.push(`${A.n} pede Força ${A.forca}: você perde 3 m de deslocamento.`);
    if (A.furt) notas.push('Esta armadura dá desvantagem em Furtividade.');
    if (c.estilo === 'defesa') p.push(['Estilo de Luta: Defesa (só com armadura)', 1]);
  } else p.push(['Base sem armadura', 10], ['Modificador de Destreza', des]);
  if (esc) p.push(['Escudo', 2]);
  return { total: soma(p), partes: p, notas, nome: nome + (esc ? ' + escudo' : '') };
};
R.ca = c => { const r = R.caPartes(c); return { valor: r.total, nome: r.nome, avisos: r.notas.filter(n => !n.startsWith('Armadura pesada')) }; };

R.deslocPartes = c => {
  const raca = R.raca(c), p = [['Deslocamento da sua raça', raca.vel]], notas = [];
  if (R.tem(c, 'mobilidade')) p.push(['Talento Mobilidade', 3]);
  const arm = R.equipados(c, 'armadura')[0];
  if (arm) { const A = R.armadura(arm.ref); if (A.forca && c.atr.for < A.forca && !raca.id.startsWith('anao')) p.push([`${A.n} sem Força ${A.forca}`, -3]); }
  let total = soma(p);
  if (c.exaustao >= 2) { total = total / 2; notas.push('Exaustão 2+: deslocamento pela metade.'); }
  const zero = c.condicoes.find(x => R.SEM_MOV.includes(x)) || (c.exaustao >= 5 ? 'Exaustão 5' : null) || (c.pvAtual === 0 ? '0 PV' : null);
  if (zero) { total = 0; notas.push(`${zero}: deslocamento 0.`); }
  return { total: Math.max(0, total), partes: p, notas };
};
R.desloc = c => R.deslocPartes(c).total;

// ---------- ataque e dano ----------
const ATRIB_ARMA = (c, W) => {
  if (!W) return ['Força', R.m(c, 'for')];
  if (!W.c) return ['Destreza (arma à distância)', R.m(c, 'des')];
  if (W.acu) return R.m(c, 'des') > R.m(c, 'for') ? ['Destreza (arma de acuidade: usa a maior)', R.m(c, 'des')] : ['Força (arma de acuidade: usa a maior)', R.m(c, 'for')];
  return ['Força', R.m(c, 'for')];
};
// o = { mag: usar -5/+10, bonusTipo: 'mag'|'haste'|'duas'|null }
R.ataquePartes = (c, item, o = {}) => {
  const W = item ? R.arma(item.ref) : null;
  const p = [ATRIB_ARMA(c, W), ['Bônus de proficiência', R.prof(c.nivel)]], notas = [];
  if (W && c.armaSag) p.push(['Arma Sagrada (Carisma, mín. +1)', Math.max(1, R.m(c, 'car'))]);
  if (o.mag && W && W.pes && W.c && R.tem(c, 'mag')) p.push(['Mestre de Armas Grandes (troca acerto por dano)', -5]);
  if (W && W.pes && R.raca(c).pequeno) notas.push('Criatura Pequena com arma pesada: desvantagem.');
  if (W && !W.c) notas.push('Atacar à distância com um inimigo a 1,5 m de você dá desvantagem.');
  return { total: soma(p), partes: p, notas };
};
R.modoAtaque = (c, item, escolha = 0, o = {}) => {
  const W = item ? R.arma(item.ref) : null;
  const v = [...R.vantAtaque(c)], d = [...R.desvAtaque(c)];
  if (escolha > 0) v.push('vantagem marcada por você'); if (escolha < 0) d.push('desvantagem marcada por você');
  if (o.voto) v.push('Voto de Inimizade');
  if (W && W.pes && R.raca(c).pequeno) d.push('Pequeno com arma pesada');
  return { modo: v.length && d.length ? 0 : v.length ? 1 : d.length ? -1 : 0, vant: v, desv: d };
};

// o = { mag, bonusTipo, marcado (alvo da Marca do Caçador) }
R.danoPartes = (c, item, o = {}) => {
  const W = item ? R.arma(item.ref) : null, dados = [], fixos = [], notas = [];
  const duas = !!(W && (W.duas || (W.vers && item.duasMaos)));
  if (!W) { fixos.push(['Ataque desarmado: dano base', 1], ['Modificador de Força', R.m(c, 'for')]); return { dados, fixos, notas: ['Dano de concussão.'], tipo: 'concussão', melee: true, arma: false }; }
  const gwf = c.estilo === 'armas' && W.c && duas && o.bonusTipo !== 'haste';
  if (o.bonusTipo === 'haste') dados.push({ rot: 'Outra ponta da arma (Maestria em Arma de Haste)', dado: '1d4', tipo: 'concussão', arma: true });
  else dados.push({ rot: `${W.n}${W.vers ? (duas ? ' (com 2 mãos)' : ' (com 1 mão)') : ''}`, dado: duas && W.vers ? W.vers : W.dano, tipo: W.dt, arma: true, gwf });
  const [rot, m] = ATRIB_ARMA(c, W);
  if (o.bonusTipo === 'duas' && m > 0) notas.push('Ataque com a segunda arma: o modificador positivo não entra no dano.');
  else fixos.push(['Modificador de ' + rot.split(' ')[0], m]);
  if (c.estilo === 'duelismo' && W.c && !duas && R.equipados(c, 'arma').length === 1 && o.bonusTipo !== 'duas') fixos.push(['Estilo Duelismo (uma arma, uma mão)', 2]);
  if (o.mag && W.pes && W.c && R.tem(c, 'mag')) fixos.push(['Mestre de Armas Grandes', 10]);
  if (gwf) notas.push('Estilo Armas Grandes: 1 ou 2 nos dados da arma são rolados de novo (uma vez).');
  if (W.c && c.nivel >= 11) dados.push({ rot: 'Destruição Divina Aprimorada', dado: '1d8', tipo: 'radiante' });
  const conc = c.concentracao && R.magia(c.concentracao);
  if (conc && conc.porAcerto && (!conc.porAcerto.soAlvo || o.marcado)) dados.push({ rot: conc.n + ' (magia ativa)', dado: conc.porAcerto.dado, tipo: conc.porAcerto.tipo === 'arma' ? W.dt : conc.porAcerto.tipo });
  if (conc && conc.porAcerto && conc.porAcerto.soAlvo && !o.marcado) notas.push('Marca do Caçador só soma contra o alvo marcado.');
  if (c.smitePend) {
    const sm = R.magia(c.smitePend.n).smite;
    if (sm.alvo === 'corpo' && !W.c) notas.push(`${c.smitePend.n} só ativa em ataque corpo a corpo.`);
    else if (sm.dado) dados.push({ rot: `${c.smitePend.n} (ativa neste acerto)`, dado: R.dadoEscalado(sm, c.smitePend.slot, R.magia(c.smitePend.n).l), tipo: sm.tipo, smite: true });
    else notas.push(`${c.smitePend.n}: ${sm.efeito}`);
  }
  return { dados, fixos, notas, tipo: W.dt, melee: !!W.c, arma: true };
};
R.dadoEscalado = (sm, slot, nivel) => {
  if (!sm.esc || slot <= nivel) return sm.dado;
  const [n, f] = sm.dado.split('d').map(Number), [en] = sm.esc.split('d').map(Number);
  return (n + en * (slot - nivel)) + 'd' + f;
};

// ---------- Destruição Divina ----------
R.smiteDados = (slot, inimigoMau) => Math.min(5, 1 + slot) + (inimigoMau ? 1 : 0);
R.smitePartes = (slot, mau) => {
  const p = [['Espaço de 1° nível', '2d8']];
  if (slot > 1) p.push([`+1d8 por nível acima do 1° (espaço de ${slot}°)`, `+${Math.min(3, slot - 1)}d8`]);
  if (slot >= 5) p.push(['Limite: no máximo 5d8 (espaço de 5° não passa disso)', '']);
  if (mau) p.push(['Alvo é corruptor ou morto-vivo', '+1d8']);
  return { total: R.smiteDados(slot, mau) + 'd8', partes: p, notas: ['Dano radiante. Num crítico, todos esses dados dobram.'] };
};

// ---------- dados ----------
R.rolar = (expr, rng = Math.random, dobrar = false) => {
  const partes = [];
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
R.d20 = (bonus = 0, modo = 0, rng = Math.random) => {
  const a = 1 + Math.floor(rng() * 20), b = 1 + Math.floor(rng() * 20);
  const nat = modo > 0 ? Math.max(a, b) : modo < 0 ? Math.min(a, b) : a;
  return { nat, outro: modo ? (nat === a ? b : a) : null, total: nat + bonus, crit: nat === 20, falha: nat === 1, modo };
};
// Rola o dano detalhado (crit dobra os dados; Armas Grandes rerrola 1-2; Ataques Selvagens no crítico)
R.rolarDano = (c, dp, crit, rng = Math.random) => {
  const linhas = [];
  dp.dados.forEach((d, i) => {
    const [n, f] = d.dado.split('d').map(Number);
    let qtd = n * (crit ? 2 : 1);
    if (crit && i === 0 && d.arma && dp.melee && R.raca(c).id === 'meio-orc') qtd += 1;
    const rolls = [], rerr = [];
    for (let k = 0; k < qtd; k++) {
      let r = 1 + Math.floor(rng() * f);
      if (d.gwf && r <= 2) { rerr.push(r); r = 1 + Math.floor(rng() * f); }
      rolls.push(r);
    }
    linhas.push({ rot: d.rot, dado: qtd + 'd' + f, rolls, rerr, soma: rolls.reduce((a, x) => a + x, 0), tipo: d.tipo });
  });
  const fixo = soma(dp.fixos);
  const total = Math.max(0, linhas.reduce((a, l) => a + l.soma, 0) + fixo);
  const porTipo = {};
  linhas.forEach(l => { porTipo[l.tipo] = (porTipo[l.tipo] || 0) + l.soma; });
  porTipo[dp.tipo] = (porTipo[dp.tipo] || 0) + fixo;
  return { total, linhas, fixos: dp.fixos, porTipo };
};

// ---------- magias ----------
R.magia = n => M.find(m => m.n === n);
R.magiasJuramento = c => {
  const J = c.juramento && D.juramentos[c.juramento];
  if (!J) return [];
  return Object.keys(J.magias).filter(k => +k <= c.nivel).flatMap(k => J.magias[k]);
};
R.listaPaladino = c => M.filter(m => m.f === 'P' && m.l <= R.maiorEspaco(c));
R.juramentoNivel = (c, nv) => (c.nivel >= nv ? c.juramento : null);
R.encerrarConc = c => { c.concentracao = null; c.concFim = null; c.smitePend = null; };

// verifica (sem gastar) se dá para conjurar agora
R.podeConjurar = (c, mg, slot) => {
  if (R.incapacitado(c)) return { ok: false, msg: R.motivoIncap(c) };
  if (slot < mg.l) return { ok: false, msg: `${mg.n} é de ${mg.l}° nível: precisa de um espaço de ${mg.l}° ou maior.` };
  const max = R.espacosMax(c);
  if (!max[slot - 1]) return { ok: false, msg: `Você não tem espaços de ${slot}° nível.` };
  if (c.espacosUsados[slot - 1] >= max[slot - 1]) return { ok: false, msg: `Seus espaços de ${slot}° nível acabaram (voltam no descanso longo).` };
  if (c.emCombate) {
    const t = c.turno;
    if (mg.t === 'ação') {
      if (t.acao) return { ok: false, msg: 'Você já usou sua ação neste turno.' };
      if (t.magiaBonus) return { ok: false, msg: 'Regra: no turno em que você conjura uma magia com ação bônus, só pode conjurar outra se for um truque. Você não tem truques.' };
    } else if (mg.t === 'ação bônus') {
      if (t.bonus) return { ok: false, msg: 'Você já usou sua ação bônus neste turno.' };
      if (t.magia) return { ok: false, msg: 'Regra: se você conjura uma magia com ação bônus, não pode conjurar outra magia no mesmo turno (só truques). Você já conjurou uma neste turno.' };
    } else return { ok: false, msg: `${mg.n} leva ${mg.tempo} para conjurar: não dá para usar no meio do combate.` };
  }
  return { ok: true };
};
R.conjurar = (c, nomeMagia, slot) => {
  const mg = R.magia(nomeMagia);
  if (!mg) return { ok: false, msg: 'Magia desconhecida.' };
  const pode = R.podeConjurar(c, mg, slot);
  if (!pode.ok) return pode;
  c.espacosUsados[slot - 1]++;
  if (c.emCombate) { if (mg.t === 'ação') c.turno.acao = true; else { c.turno.bonus = true; c.turno.magiaBonus = true; } c.turno.magia = true; }
  c.trocaLiberada = false;
  let aviso = '';
  if (mg.c) {
    if (c.concentracao && c.concentracao !== mg.n) aviso = `Você parou de se concentrar em ${c.concentracao} (só dá para manter uma magia de concentração).`;
    R.encerrarConc(c);
    c.concentracao = mg.n;
    if (c.emCombate) c.concFim = mg.d === '1 min' ? c.rodada + 10 : mg.d === '1 rodada' ? c.rodada + 1 : null;
  }
  if (mg.smite) c.smitePend = { n: mg.n, slot };
  return { ok: true, msg: `${mg.n} conjurada com espaço de ${slot}°.`, aviso };
};

// ---------- economia do turno ----------
R.turnoVazio = () => ({ acao: false, bonus: false, reacao: false, objeto: false, mov: 0, disparada: false, ataquesRest: 0, atacou: false, armasUsadas: [], atqBonus: null, magia: false, magiaBonus: false, morte: false, esquiva: false, ultimo: null });
R.iniciarCombate = c => { c.emCombate = true; c.rodada = 0; c.trocaLiberada = false; return R.novoTurno(c); };
R.encerrarCombate = c => { c.emCombate = false; c.turno = R.turnoVazio(); c.concFim = null; c.armaSagFim = null; };
R.novoTurno = c => {
  const msgs = [];
  c.turno = R.turnoVazio(); // ação, ação bônus, movimento e reação voltam no início do seu turno
  c.rodada = (c.rodada || 0) + 1;
  if (c.concFim && c.rodada > c.concFim) { msgs.push(`${c.concentracao} acabou (durou o tempo máximo).`); R.encerrarConc(c); }
  if (c.armaSagFim && c.rodada > c.armaSagFim) { c.armaSag = false; c.armaSagFim = null; msgs.push('Arma Sagrada acabou (1 minuto).'); }
  return msgs;
};
const MSG = { acao: 'Você já usou sua ação neste turno.', bonus: 'Você já usou sua ação bônus neste turno.', reacao: 'Você já usou sua reação (ela volta no início do seu próximo turno).' };
R.gastar = (c, tipo) => {
  if (R.incapacitado(c)) return { ok: false, msg: R.motivoIncap(c) };
  if (!c.emCombate || !tipo) return { ok: true };
  if (c.turno[tipo]) return { ok: false, msg: MSG[tipo] };
  c.turno[tipo] = true;
  return { ok: true };
};
R.verificar = (c, tipo) => {
  if (R.incapacitado(c)) return { ok: false, msg: R.motivoIncap(c) };
  if (!c.emCombate || !tipo) return { ok: true };
  return c.turno[tipo] ? { ok: false, msg: MSG[tipo] } : { ok: true };
};

// origem: 'acao' | 'bonus' | 'reacao'
R.podeAtacar = (c, origem) => {
  if (R.incapacitado(c)) return { ok: false, msg: R.motivoIncap(c) };
  if (!c.emCombate) return { ok: true };
  const t = c.turno;
  if (origem === 'acao') {
    if (t.ataquesRest > 0) return { ok: true };
    if (t.atacou) return { ok: false, msg: `Você já fez ${R.ataques(c) > 1 ? 'os ' + R.ataques(c) + ' ataques' : 'o ataque'} da sua ação Atacar.` };
    if (t.acao) return { ok: false, msg: MSG.acao };
    return { ok: true };
  }
  if (origem === 'bonus') return t.atqBonus && !t.atqBonus.feito ? { ok: true } : { ok: false, msg: 'Você não tem um ataque bônus liberado.' };
  return t.reacao ? { ok: false, msg: MSG.reacao } : { ok: true };
};
R.iniciarAtaque = (c, origem, item) => {
  const p = R.podeAtacar(c, origem);
  if (!p.ok) return p;
  if (c.emCombate) {
    const t = c.turno;
    if (origem === 'acao') {
      if (t.ataquesRest > 0) t.ataquesRest--; else { t.acao = true; t.atacou = true; t.ataquesRest = R.ataques(c) - 1; }
      if (item) t.armasUsadas.push(item.ref);
    } else if (origem === 'bonus') t.atqBonus.feito = true;
    else t.reacao = true;
  }
  return { ok: true };
};
R.registrarAtaque = (c, item, origem, res, opts = {}) => {
  const W = item ? R.arma(item.ref) : null;
  c.turno.ultimo = { id: item ? item.id : 'des', melee: !W || !!W.c, arma: !!W, acertou: res.crit ? true : res.falha ? false : null, crit: !!res.crit, dano: false, smite: false, origem, bonusTipo: opts.bonusTipo || null, mag: !!opts.mag, marcado: !!opts.marcado };
};
R.marcarResultado = (c, acertou, crit = false) => { const u = c.turno.ultimo; if (!u) return; u.acertou = acertou; u.crit = acertou && crit; };

R.podeDano = c => {
  const u = c.turno.ultimo;
  if (!u) return { ok: false, msg: 'Faça um ataque primeiro.' };
  if (u.acertou === null) return { ok: false, msg: 'Diga se o ataque acertou (o Mestre confirma pela CA do alvo).' };
  if (!u.acertou) return { ok: false, msg: 'O ataque errou: não há dano.' };
  if (u.dano) return { ok: false, msg: 'O dano deste acerto já foi rolado.' };
  return { ok: true };
};
R.podeSmite = c => {
  if (c.nivel < 2) return { ok: false, msg: 'Destruição Divina chega no nível 2.' };
  const u = c.turno.ultimo;
  if (!u || !u.acertou) return { ok: false, msg: 'Só depois de acertar um ataque.' };
  if (!u.arma || !u.melee) return { ok: false, msg: 'Só funciona com ataque corpo a corpo com arma (não vale à distância nem desarmado).' };
  if (u.smite) return { ok: false, msg: 'Você já usou Destruição Divina neste acerto (é uma por acerto).' };
  if (!R.espacosMax(c).some((m, i) => m - c.espacosUsados[i] > 0)) return { ok: false, msg: 'Você não tem espaços de magia livres.' };
  return { ok: true };
};
R.smite = (c, slot, mau, rng = Math.random) => {
  const p = R.podeSmite(c);
  if (!p.ok) return p;
  const mx = R.espacosMax(c)[slot - 1];
  if (!mx || c.espacosUsados[slot - 1] >= mx) return { ok: false, msg: `Sem espaço de ${slot}° nível livre.` };
  c.espacosUsados[slot - 1]++; c.turno.ultimo.smite = true;
  const n = R.smiteDados(slot, mau), crit = c.turno.ultimo.crit;
  const r = R.rolar(n + 'd8', rng, crit);
  return { ok: true, total: r.total, rolls: r.partes[0].rolls, n: crit ? n * 2 : n, crit };
};

// libera um ataque com ação bônus (talentos / duas armas)
R.opcoesAtaqueBonus = c => {
  const t = c.turno, out = [];
  if (!c.emCombate) return out;
  const u = t.ultimo;
  if (R.tem(c, 'mag')) out.push({ tipo: 'mag', nome: 'Ataque bônus (Mestre de Armas Grandes)', ok: !!(u && u.crit && u.melee && u.arma) || !!t.derrubou, req: 'Só depois de um crítico corpo a corpo ou de derrubar uma criatura a 0 PV neste turno.' });
  if (R.tem(c, 'haste')) out.push({ tipo: 'haste', nome: 'Ataque com a outra ponta (Maestria em Arma de Haste)', ok: t.armasUsadas.some(r => ['Glaive', 'Alabarda', 'Bordão'].includes(r)), req: 'Só depois de usar a ação Atacar com glaive, alabarda ou bordão.' });
  const leves = R.equipados(c, 'arma').filter(i => { const W = R.arma(i.ref); return W && W.c && (W.leve || R.tem(c, 'ambidestro')); });
  if (leves.length >= 2) out.push({ tipo: 'duas', nome: 'Atacar com a segunda arma (duas armas)', ok: t.armasUsadas.some(r => leves.some(i => i.ref === r)), req: 'Só depois de atacar (ação Atacar) com uma arma leve, segurando outra arma leve na outra mão.' });
  return out;
};
R.liberarAtaqueBonus = (c, tipo) => {
  const o = R.opcoesAtaqueBonus(c).find(x => x.tipo === tipo);
  if (!o) return { ok: false, msg: 'Opção indisponível.' };
  if (!o.ok) return { ok: false, msg: o.req };
  const g = R.gastar(c, 'bonus');
  if (!g.ok) return g;
  c.turno.atqBonus = { tipo, feito: false };
  return { ok: true };
};

// ---------- movimento ----------
R.movMax = c => R.desloc(c) * (c.turno.disparada ? 2 : 1);
R.mover = (c, metros, dificil = false) => {
  if (!c.emCombate) return { ok: true, custo: 0 };
  const caido = c.condicoes.includes('Caído');
  const custo = metros * (1 + (caido ? 1 : 0) + (dificil ? 1 : 0));
  if (R.desloc(c) === 0) return { ok: false, msg: 'Seu deslocamento é 0 agora: ' + R.deslocPartes(c).notas.join(' ') };
  if (c.turno.mov + custo > R.movMax(c)) return { ok: false, msg: `Isso custaria ${custo} m e você só tem ${R.movMax(c) - c.turno.mov} m de movimento.` };
  c.turno.mov += custo;
  return { ok: true, custo };
};
R.levantar = c => {
  if (!c.condicoes.includes('Caído')) return { ok: false, msg: 'Você não está caído.' };
  const custo = R.desloc(c) / 2;
  if (c.emCombate) {
    if (R.desloc(c) === 0) return { ok: false, msg: 'Com deslocamento 0 você não consegue se levantar.' };
    if (c.turno.mov + custo > R.movMax(c)) return { ok: false, msg: `Levantar custa metade do deslocamento (${custo} m) e você não tem movimento suficiente.` };
    c.turno.mov += custo;
  }
  c.condicoes = c.condicoes.filter(x => x !== 'Caído');
  return { ok: true, custo };
};

// ---------- PV ----------
R.dano = (c, n) => {
  let resto = n;
  if (c.pvTemp > 0) { const t = Math.min(c.pvTemp, resto); c.pvTemp -= t; resto -= t; }
  const antes = c.pvAtual;
  c.pvAtual = Math.max(0, c.pvAtual - resto);
  const info = { sofrido: resto, cdConc: c.concentracao && resto > 0 && c.pvAtual > 0 ? Math.max(10, Math.floor(resto / 2)) : 0 };
  if (antes > 0 && c.pvAtual === 0) {
    info.caiu = true;
    if (resto - antes >= R.maxPV(c)) info.mortoInstantaneo = true;
    if (c.concentracao) { info.perdeuConc = c.concentracao; R.encerrarConc(c); }
  }
  if (antes === 0 && resto > 0) { c.morte.f = Math.min(3, c.morte.f + 1); info.falhaMorte = true; }
  return info;
};
R.cdConcPartes = dano => ({ total: Math.max(10, Math.floor(dano / 2)), partes: [['Mínimo da regra', 10], [`Metade do dano (${dano} ÷ 2, para baixo)`, Math.floor(dano / 2)]], notas: ['A CD é o maior dos dois números. Se sofrer dano de várias fontes, faz um teste para cada.'] });
R.cura = (c, n) => {
  if (R.morto(c)) return;
  c.pvAtual = Math.min(R.maxPV(c), c.pvAtual + n);
  if (n > 0) c.morte = { s: 0, f: 0 };
};
R.testeMorte = (c, rng = Math.random) => {
  if (c.pvAtual > 0) return { ok: false, msg: 'Você não está a 0 PV.' };
  if (R.morto(c)) return { ok: false, msg: 'Você já morreu.' };
  if (c.morte.s >= 3) return { ok: false, msg: 'Você está estável: não precisa mais rolar.' };
  if (c.emCombate && c.turno.morte) return { ok: false, msg: 'O teste contra a morte é feito uma vez, no início de cada um dos seus turnos.' };
  if (c.emCombate) c.turno.morte = true;
  const d = 1 + Math.floor(rng() * 20);
  let res;
  if (d === 20) { c.pvAtual = 1; c.morte = { s: 0, f: 0 }; res = 'vinte'; }
  else if (d === 1) { c.morte.f = Math.min(3, c.morte.f + 2); res = 'um'; }
  else if (d >= 10) { c.morte.s++; res = 'sucesso'; }
  else { c.morte.f++; res = 'falha'; }
  return { ok: true, d, res };
};

// ---------- descanso ----------
R.descansoCurto = c => {
  if (c.emCombate) return { ok: false, msg: 'Não dá para descansar durante o combate. Encerre o combate primeiro.' };
  c.usos.canalizar = 0;
  (c.contadores || []).forEach(x => { if (x.rec === 'curto') x.usado = 0; });
  return { ok: true };
};
R.gastarDV = (c, rng = Math.random) => {
  if (c.emCombate) return { ok: false, msg: 'Dados de Vida só são gastos durante um descanso curto.' };
  if (c.dvGastos >= c.nivel) return { ok: false, msg: 'Você não tem Dados de Vida sobrando (voltam metade no descanso longo).' };
  if (c.pvAtual >= R.maxPV(c)) return { ok: false, msg: 'Seus PV já estão no máximo.' };
  const r = 1 + Math.floor(rng() * 10), g = Math.max(0, r + R.m(c, 'con'));
  c.dvGastos++; R.cura(c, g);
  return { ok: true, rolagem: r, cura: g };
};
R.descansoLongo = c => {
  if (c.emCombate) return { ok: false, msg: 'Não dá para descansar durante o combate. Encerre o combate primeiro.' };
  if (R.morto(c)) return { ok: false, msg: 'Personagens mortos não descansam. Só magia (como Revivificar) traz de volta.' };
  if (c.pvAtual === 0) return { ok: false, msg: 'Regra: você precisa ter pelo menos 1 PV no início do descanso longo para receber os benefícios. Peça a um aliado para curar ou estabilizar você.' };
  c.exaustao = Math.max(0, c.exaustao - 1);
  c.pvAtual = R.maxPV(c); c.pvTemp = 0; c.morte = { s: 0, f: 0 };
  c.espacosUsados = [0, 0, 0, 0, 0];
  c.usos = { sentido: 0, cura: 0, canalizar: 0, toque: 0, capstone: 0, sentinela: 0 };
  c.dvGastos = Math.max(0, c.dvGastos - Math.max(1, Math.floor(c.nivel / 2)));
  R.encerrarConc(c); c.armaSag = false; c.voto = false;
  c.trocaLiberada = c.nivel >= 2;
  (c.contadores || []).forEach(x => { x.usado = 0; });
  return { ok: true };
};

// ---------- recursos de classe ----------
// k = recurso; tipo = 'acao' | 'bonus' | 'reacao'
R.usarRecurso = (c, k, tipo) => {
  if (R.usosMax(c, k) - (c.usos[k] || 0) <= 0) return { ok: false, msg: 'Sem usos restantes (veja na aba Habilidades quando voltam).' };
  const g = R.verificar(c, tipo);
  if (!g.ok) return g;
  R.gastar(c, tipo);
  c.usos[k]++;
  return { ok: true };
};
R.curaPelasMaos = (c, pts, emSi, limpar) => {
  const rest = R.poco(c) - c.usos.cura;
  const custo = limpar ? 5 : pts;
  if (!(custo > 0)) return { ok: false, msg: 'Diga quantos pontos gastar.' };
  if (custo > rest) return { ok: false, msg: `Seu poço só tem ${rest} ponto(s).` };
  const g = R.verificar(c, 'acao');
  if (!g.ok) return g;
  R.gastar(c, 'acao');
  c.usos.cura += custo;
  if (emSi && !limpar) R.cura(c, pts);
  return { ok: true, rest: rest - custo };
};
R.acaoGenerica = (c, id) => {
  const g = R.gastar(c, 'acao');
  if (!g.ok) return g;
  if (id === 'disparada') c.turno.disparada = true;
  if (id === 'esquivar') c.turno.esquiva = true;
  return { ok: true };
};

// ---------- características por nível ----------
R.caracteristicas = c => {
  const out = D.classe.filter(f => f.nv <= c.nivel).map(f => ({ ...f, fonte: 'Paladino' }));
  if (c.nivel >= 3) out.push({ nv: 3, id: 'canalizar', nome: D.canalizar.nome, tipo: 'acao', desc: D.canalizar.desc, rec: 'canalizar', fonte: 'Paladino' });
  const J = c.juramento && D.juramentos[c.juramento];
  if (J) J.feats.filter(f => f.nv <= c.nivel).forEach(f => out.push({ ...f, fonte: J.nome }));
  return out;
};
R.futuras = c => {
  const out = D.classe.filter(f => f.nv > c.nivel).map(f => ({ ...f, fonte: 'Paladino' }));
  const J = c.juramento && D.juramentos[c.juramento];
  if (J) J.feats.filter(f => f.nv > c.nivel).forEach(f => out.push({ ...f, fonte: J.nome }));
  return out.sort((a, b) => a.nv - b.nv);
};

// ---------- talentos ----------
R.talentoOk = (c, t) => {
  if (c.talentos.includes(t.id) && t.id !== 'adepto-elem') return false;
  const p = t.pre || {};
  if (p.conj && c.nivel < 2) return false;
  if (p.intsab && Math.max(c.atr.int, c.atr.sab) < p.intsab) return false;
  if (t.asi && t.asi.every(a => c.atr[a] >= 20)) return false;
  return !['for', 'des', 'car'].some(a => p[a] && c.atr[a] < p[a]);
};
R.preTexto = t => {
  const p = t.pre; if (!p) return '';
  const r = [];
  if (p.conj) r.push('conjurar magia'); if (p.intsab) r.push('Int ou Sab ' + p.intsab);
  ['for', 'des', 'car'].forEach(a => { if (p[a]) r.push(R.nomeAttr(a) + ' ' + p[a]); });
  return r.join(', ');
};

// ---------- subir de nível ----------
R.previa = (c, novoNivel, juramentoEscolhido) => {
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
    prepAntes: R.preparadasMax(c), prepDepois: R.preparadasMax(novo), prof: R.prof(novoNivel),
    novasListas: newSlots.length > oldSlots.length ? newSlots.length : 0,
  };
};
R.subirNivel = (c, e) => {
  const nv = c.nivel + 1;
  if (nv > 20) return { ok: false, msg: 'Nível máximo.' };
  if (c.emCombate) return { ok: false, msg: 'Não dá para subir de nível no meio do combate. Encerre o combate primeiro.' };
  if (R.morto(c)) return { ok: false, msg: 'Personagem morto não sobe de nível.' };
  const p = R.previa(c, nv, e.juramento);
  if (p.estilo && !D.estilos[e.estilo]) return { ok: false, msg: 'Escolha um Estilo de Luta.' };
  if (p.juramento && !D.juramentos[e.juramento]) return { ok: false, msg: 'Escolha um Juramento.' };
  if (!(e.hp >= 1 && e.hp <= 10)) return { ok: false, msg: 'PV do nível precisa ser de 1 a 10 (d10) ou o valor fixo 6.' };
  if (p.asi) {
    if (!e.asi) return { ok: false, msg: 'Escolha um aumento de atributo ou um talento.' };
    if (e.asi.tipo === 'atr') {
      if (!e.asi.a) return { ok: false, msg: 'Escolha o atributo.' };
      if (e.asi.b && e.asi.a === e.asi.b) return { ok: false, msg: 'Escolha dois atributos diferentes.' };
      const pts = e.asi.b ? [[e.asi.a, 1], [e.asi.b, 1]] : [[e.asi.a, 2]];
      for (const [a, n] of pts) if (c.atr[a] + n > 20) return { ok: false, msg: `${R.nomeAttr(a)} não pode passar de 20 (está em ${c.atr[a]}).` };
      pts.forEach(([a, n]) => { c.atr[a] += n; });
    } else {
      const t = D.talentos.find(x => x.id === e.asi.id);
      if (!t) return { ok: false, msg: 'Talento inválido.' };
      if (!R.talentoOk(c, t)) return { ok: false, msg: `Você não cumpre o pré-requisito de ${t.nome}${t.pre ? ' (' + R.preTexto(t) + ')' : ''} ou já tem esse talento.` };
      if (t.asi) {
        const a = e.asi.attr || t.asi[0];
        if (!t.asi.includes(a)) return { ok: false, msg: 'Atributo inválido para este talento.' };
        if (c.atr[a] + 1 > 20) return { ok: false, msg: `${R.nomeAttr(a)} já está em 20.` };
        c.atr[a] += 1;
        if (t.id === 'resiliente') { c.salvaExtra = c.salvaExtra || []; c.salvaExtra.push(a); }
      }
      c.talentos.push(t.id);
      if (t.rec2) c.contadores.push({ ...t.rec2, usado: 0 });
    }
  }
  if (p.estilo) c.estilo = e.estilo;
  if (p.juramento) c.juramento = e.juramento;
  const maxAntes = R.maxPV(c);
  c.nivel = nv;
  c.hpGanhos.push(e.hp);
  c.pvAtual = Math.min(R.maxPV(c), c.pvAtual + (R.maxPV(c) - maxAntes));
  c.preparadas = c.preparadas.filter(n => !R.magiasJuramento(c).includes(n));
  while (c.espacosUsados.length < 5) c.espacosUsados.push(0);
  return { ok: true, msg: `Você agora é nível ${nv}!` };
};

// ---------- criação ----------
R.novoPersonagem = o => {
  const raca = D.racas.find(r => r.id === o.racaId);
  const atr = { ...o.base };
  Object.entries(raca.bonus).forEach(([a, n]) => { atr[a] += n; });
  (o.livres || []).forEach(a => { atr[a] += 1; });
  const ant = D.antecedentes.find(a => a.id === o.antId);
  const pericias = [...new Set([...o.periciasClasse, ...ant.per, ...(raca.pericias || []), ...(o.periciasExtras || [])])];
  const c = {
    v: 2, nome: o.nome || 'Paladino', racaId: o.racaId, antId: o.antId, nivel: 1, xp: 0, atr, pericias, salvaExtra: [],
    estilo: null, juramento: null, talentos: [], hpGanhos: [], pvAtual: 0, pvTemp: 0, dvGastos: 0, morte: { s: 0, f: 0 }, exaustao: 0,
    espacosUsados: [0, 0, 0, 0, 0], usos: { sentido: 0, cura: 0, canalizar: 0, toque: 0, capstone: 0, sentinela: 0 },
    preparadas: [], concentracao: null, concFim: null, smitePend: null, inv: [], po: ant.po, condicoes: [], contadores: [],
    turno: R.turnoVazio(), emCombate: false, rodada: 0, armaSag: false, armaSagFim: null, voto: false, trocaLiberada: false, idSeq: 1,
  };
  (raca.rec || []).forEach(x => c.contadores.push({ ...x, usado: 0 }));
  if (o.talentoId) {
    const t = D.talentos.find(x => x.id === o.talentoId);
    c.talentos.push(t.id);
    if (t.asi) { const a = o.talentoAttr || t.asi[0]; c.atr[a] += 1; if (t.id === 'resiliente') c.salvaExtra.push(a); }
    if (t.rec2) c.contadores.push({ ...t.rec2, usado: 0 });
  }
  (o.equip || []).forEach(e => R.addItem(c, e));
  ant.itens.forEach(n => R.addItem(c, { nome: n, tipo: 'item' }));
  c.pvAtual = R.maxPV(c);
  return c;
};

R.addItem = (c, it) => {
  const ex = c.inv.find(x => x.tipo === (it.tipo || 'item') && x.nome === it.nome && !x.eq);
  if (ex && it.tipo !== 'armadura' && it.tipo !== 'escudo') { ex.qtd += it.qtd || 1; return ex; }
  const novo = { id: c.idSeq++, nome: it.nome, qtd: it.qtd || 1, tipo: it.tipo || 'item', ref: it.ref || null, eq: false, duasMaos: false };
  c.inv.push(novo);
  if (it.eq) R.equipar(c, novo.id, true);
  return novo;
};

// Equipar respeitando: 1 armadura, 1 escudo, no máximo 2 mãos; em combate, custo de ação/interação
R.equipar = (c, id, criando = false) => {
  const it = c.inv.find(i => i.id === id);
  if (!it || !['arma', 'armadura', 'escudo'].includes(it.tipo)) return { ok: false, msg: 'Esse item não se equipa.' };
  const tirando = it.eq;
  if (!tirando && it.tipo !== 'armadura') {
    const livres = 2 - R.maosUsadas(c);
    if (R.maosItem(it) > livres) {
      const ocup = c.inv.filter(i => i.eq && (i.tipo === 'arma' || i.tipo === 'escudo')).map(i => i.nome).join(' e ');
      return { ok: false, msg: `Suas mãos estão ocupadas (${ocup}). ${it.nome} precisa de ${R.maosItem(it)} mão(s). Guarde algo primeiro.` };
    }
  }
  if (!criando && c.emCombate) {
    if (it.tipo === 'armadura') return { ok: false, msg: 'Vestir ou tirar armadura leva minutos (pesada: 10 para vestir, 5 para tirar). Não dá durante o combate.' };
    if (it.tipo === 'escudo') { const g = R.gastar(c, 'acao'); if (!g.ok) return { ok: false, msg: 'Pegar ou largar o escudo custa 1 ação. ' + g.msg }; }
    if (it.tipo === 'arma') {
      if (!c.turno.objeto) c.turno.objeto = true;
      else { const g = R.gastar(c, 'acao'); if (!g.ok) return { ok: false, msg: 'Você já usou a interação grátis com objeto deste turno, e sacar outra arma custaria a ação Usar um Objeto. ' + g.msg }; }
    }
  }
  if (it.tipo === 'armadura' && !tirando) c.inv.forEach(i => { if (i.tipo === 'armadura') i.eq = false; });
  it.eq = !tirando;
  if (tirando) it.duasMaos = false;
  return { ok: true, msg: `${it.nome} ${tirando ? 'guardado' : 'equipado'}.` };
};
R.trocarMaos = (c, id) => {
  const it = c.inv.find(i => i.id === id), W = it && R.arma(it.ref);
  if (!W || !W.vers) return { ok: false, msg: 'Só armas versáteis podem ser usadas com 1 ou 2 mãos.' };
  if (!it.duasMaos && 2 - R.maosUsadas(c) < 1) return { ok: false, msg: 'Para usar com 2 mãos, a outra mão precisa estar livre (guarde o escudo ou a outra arma).' };
  it.duasMaos = !it.duasMaos;
  return { ok: true };
};
