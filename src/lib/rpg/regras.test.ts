/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: teste de lógica com objetos parciais; a lógica em si é tipada em regras.ts
// Testes da lógica: npm test
import assert from 'node:assert';
import * as R from './regras.ts';
const J = o => JSON.stringify(o);
const mk = (equip) => R.novoPersonagem({ nome: 'T', racaId: 'meio-elfo', antId: 'nobre', base: { for: 15, des: 8, con: 14, int: 8, sab: 10, car: 15 }, livres: ['for', 'con'], periciasClasse: ['atletismo', 'intimidacao'], periciasExtras: ['intuicao', 'percepcao'],
  equip: equip || [{ nome: 'Espada Longa', tipo: 'arma', ref: 'Espada Longa', eq: true }, { nome: 'Escudo', tipo: 'escudo', eq: true }, { nome: 'Cota de Malha', tipo: 'armadura', ref: 'Cota de Malha', eq: true }] });
const ate = (c, nv, jur = 'devocao') => { while (c.nivel < nv) { const n = c.nivel + 1, p = R.previa(c, n, jur), e = { hp: 6 }; if (p.estilo) e.estilo = 'duelismo'; if (p.juramento) e.juramento = jur; if (p.asi) e.asi = { tipo: 'atr', a: 'car', b: 'con' }; const r = R.subirNivel(c, e); assert(r.ok, r.msg); } return c; };
const espada = c => c.inv.find(i => i.ref === 'Espada Longa');

// --- criação e números com explicação ---
let c = mk();
assert.strictEqual(J(c.atr), J({ for: 16, des: 8, con: 15, int: 8, sab: 10, car: 17 }));
assert.strictEqual(R.maxPV(c), 12); assert.strictEqual(R.ca(c).valor, 18);
assert.strictEqual(R.caPartes(c).partes.map(p => p[1]).join(), '16,2', 'CA = armadura 16 + escudo 2');
assert.strictEqual(R.ataquePartes(c, espada(c)).total, 5);
assert.strictEqual(R.cdPartes(c).partes.map(p => p[1]).join(), '8,2,3');
// nível 2 duelismo: dano fixo For 3 + Duelismo 2
ate(c, 2);
assert.strictEqual(R.danoPartes(c, espada(c)).fixos.reduce((s, f) => s + f[1], 0), 5); assert.strictEqual(R.preparadasMax(c), 4);
assert(!R.subirNivel(c, { hp: 6 }).ok, 'nível 3 exige juramento');
ate(c, 3);
assert.strictEqual(R.magiasJuramento(c).join('|'), 'Proteção contra o Bem e Mal|Santuário');
c.armaSag = true; assert.strictEqual(R.ataquePartes(c, espada(c)).total, 5 + 3); c.armaSag = false;

// --- magias: fora de combate ---
assert(R.conjurar(c, 'Bênção', 1).ok); assert.strictEqual(c.concentracao, 'Bênção');
assert(R.conjurar(c, 'Escudo da Fé', 1).aviso.includes('Bênção'), 'uma concentração por vez');
assert(R.conjurar(c, 'Curar Ferimentos', 1).ok); assert(!R.conjurar(c, 'Curar Ferimentos', 1).ok, 'só 3 espaços');
assert(!R.conjurar(c, 'Ajuda', 1).ok, 'Ajuda é 2°');
R.descansoLongo(c);

// --- economia do turno ---
c = ate(mk(), 5);
R.iniciarCombate(c);
assert(R.conjurar(c, 'Bênção', 1).ok);
assert(!R.podeAtacar(c, 'acao').ok, 'conjurou com a ação: não ataca');
assert(!R.conjurar(c, 'Escudo da Fé', 1).ok, 'magia de ação bônus depois de outra magia no turno: proibido');
R.novoTurno(c);
assert(R.conjurar(c, 'Escudo da Fé', 1).ok, 'ação bônus livre');
assert(!R.conjurar(c, 'Curar Ferimentos', 1).ok, 'depois de magia com ação bônus, nada além de truque');
assert(R.iniciarAtaque(c, 'acao', espada(c)).ok && R.iniciarAtaque(c, 'acao', espada(c)).ok, 'Ataque Extra: 2 ataques');
assert(!R.iniciarAtaque(c, 'acao', espada(c)).ok, 'terceiro ataque bloqueado');
assert(R.iniciarAtaque(c, 'reacao', espada(c)).ok && !R.iniciarAtaque(c, 'reacao', espada(c)).ok, 'uma reação');
assert(!R.iniciarAtaque(c, 'bonus', espada(c)).ok, 'sem ataque bônus liberado');
R.novoTurno(c); assert(!c.turno.reacao, 'reação volta no início do turno');
assert(!R.conjurar(c, 'Convocar Montaria', 2).ok, '10 minutos: não dá em combate');

// --- Destruição Divina ---
R.iniciarAtaque(c, 'acao', espada(c)); R.registrarAtaque(c, espada(c), 'acao', { crit: false, falha: false });
assert(!R.podeSmite(c).ok, 'antes de saber se acertou');
R.marcarResultado(c, true);
const usados = c.espacosUsados[0];
const s1 = R.smite(c, 1, false, () => 0.5); assert(s1.ok && s1.n === 2 && c.espacosUsados[0] === usados + 1);
assert(!R.smite(c, 1, false).ok, 'uma Destruição por acerto');
R.iniciarAtaque(c, 'acao', null); R.registrarAtaque(c, null, 'acao', { crit: true }); assert(!R.podeSmite(c).ok, 'desarmado não aceita');
assert.strictEqual(R.smiteDados(1, false), 2); assert.strictEqual(R.smiteDados(4, true), 6); assert.strictEqual(R.smiteDados(5, false), 5);
// dano só depois de acertar e uma vez
R.novoTurno(c); R.iniciarAtaque(c, 'acao', espada(c)); R.registrarAtaque(c, espada(c), 'acao', { crit: false });
assert(!R.podeDano(c).ok); R.marcarResultado(c, false); assert(!R.podeDano(c).ok, 'errou: sem dano');

// --- magia de Destruição soma no próximo acerto; Auxílio Divino soma em todo acerto ---
R.encerrarCombate(c); R.descansoLongo(c);
R.conjurar(c, 'Destruição Trovejante', 1);
assert(R.danoPartes(c, espada(c)).dados.some(d => d.dado === '2d6' && d.tipo === 'trovejante'));
R.conjurar(c, 'Auxílio Divino', 1);
assert(!c.smitePend, 'trocar a concentração descarta a Destruição pendente');
assert(R.danoPartes(c, espada(c)).dados.some(d => d.dado === '1d4' && d.tipo === 'radiante'));
R.descansoLongo(c); R.conjurar(c, 'Marca da Punição', 2);
assert(R.danoPartes(c, espada(c)).dados.some(d => d.dado === '2d6'), 'Marca da Punição 2° = 2d6');
R.descansoLongo(c); R.conjurar(c, 'Destruição Lancinante', 2);
assert(R.danoPartes(c, espada(c)).dados.some(d => d.dado === '2d6' && d.tipo === 'fogo'), 'Lancinante +1d6 por nível acima do 1°');

// --- rolagem de dano ---
const dp = R.danoPartes(mk(), null); assert.strictEqual(R.rolarDano(mk(), dp, false).total, 1 + 3, 'desarmado 1 + For');
const dpe = R.danoPartes(c, espada(c)); const rc = R.rolarDano(c, { ...dpe, dados: [dpe.dados[0]] }, true, () => 0);
assert.strictEqual(rc.linhas[0].rolls.length, 2, 'crítico dobra os dados');

// --- movimento ---
c = mk(); R.iniciarCombate(c);
assert(R.mover(c, 6).ok && R.mover(c, 3).ok && !R.mover(c, 1.5).ok, 'deslocamento 9 m');
R.acaoGenerica(c, 'disparada'); assert(R.mover(c, 9).ok && !R.mover(c, 1.5).ok, 'Disparada dobra');
R.novoTurno(c); c.condicoes.push('Caído');
assert(R.mover(c, 3).ok && c.turno.mov === 6, 'rastejar custa o dobro');
assert(!R.levantar(c).ok, 'sobram 3 m, levantar custa 4,5 m');
R.novoTurno(c); assert(R.levantar(c).ok && c.turno.mov === 4.5 && !c.condicoes.includes('Caído'));
c.condicoes.push('Agarrado'); assert.strictEqual(R.desloc(c), 0); c.condicoes = [];
c.exaustao = 2; assert.strictEqual(R.desloc(c), 4.5); c.exaustao = 4; assert.strictEqual(R.maxPV(c), 6); c.exaustao = 0;

// --- condições e incapacidade ---
c.condicoes.push('Atordoado'); assert(!R.podeAtacar(c, 'acao').ok); assert(R.salvaPartes(c, 'des').notas.some(n => /falha/i.test(n))); c.condicoes = [];
c.condicoes.push('Envenenado'); assert.strictEqual(R.modoAtaque(c, espada(c)).modo, -1);
assert.strictEqual(R.modoAtaque(c, espada(c), 0, { voto: true }).modo, 0, 'vantagem e desvantagem se anulam'); c.condicoes = [];

// --- equipamento ---
R.encerrarCombate(c);
const gs = R.addItem(c, { nome: 'Espada Grande', tipo: 'arma', ref: 'Espada Grande' });
assert(!R.equipar(c, gs.id).ok, 'duas mãos + escudo: não cabe');
const esc = c.inv.find(i => i.tipo === 'escudo'); R.equipar(c, esc.id); R.equipar(c, espada(c).id);
assert(R.equipar(c, gs.id).ok, 'mãos livres: cabe');
R.equipar(c, gs.id); R.equipar(c, espada(c).id);
assert(R.trocarMaos(c, espada(c).id).ok && R.danoPartes(c, espada(c)).dados[0].dado === '1d10', 'versátil com 2 mãos');
assert(!R.equipar(c, esc.id).ok, 'escudo não cabe com espada em 2 mãos');
R.iniciarCombate(c);
const pl = R.addItem(c, { nome: 'Placas', tipo: 'armadura', ref: 'Placas' });
assert(!R.equipar(c, pl.id).ok, 'armadura não se troca em combate');
R.trocarMaos(c, espada(c).id); assert(R.equipar(c, esc.id).ok && c.turno.acao, 'escudo em combate custa a ação');
R.encerrarCombate(c);

// --- descanso, morte e preparo de magias ---
c = ate(mk(), 6);
assert.strictEqual(R.salvaPartes(c, 'sab').partes.length, 3, 'Aura de Proteção conta para você');
c.pvAtual = 0; assert(!R.descansoLongo(c).ok, 'precisa de 1 PV');
R.iniciarCombate(c); assert(R.testeMorte(c, () => 0.6).ok && !R.testeMorte(c).ok, 'um teste por turno');
R.novoTurno(c); R.testeMorte(c, () => 0.6); R.novoTurno(c); R.testeMorte(c, () => 0.6);
assert.strictEqual(c.morte.s, 3); assert(!R.descansoCurto(c).ok, 'sem descanso em combate');
for (let d = 1; d <= 20; d++) { const x = ate(mk(), 1); x.pvAtual = 0; assert.strictEqual((R.testeMorte(x, () => (d - 0.5) / 20) as { d: number }).d, d, 'd20 da mesa vira o mesmo número'); }
R.encerrarCombate(c); R.cura(c, 5); assert(R.descansoLongo(c).ok && c.trocaLiberada, 'troca liberada após descanso longo');
assert(!R.subirNivel(Object.assign(c, { emCombate: true }), { hp: 6 }).ok, 'não sobe de nível em combate'); c.emCombate = false;
c.pvAtual = 5; assert(R.dano(c, 5 + R.maxPV(c)).mortoInstantaneo, 'dano maciço');
c = mk(); c.pvAtual = 5; assert(!R.dano(c, 10).mortoInstantaneo, 'excedente 5 < 12 não mata');

// --- subir até 20 e talentos ---
c = mk();
for (let n = 2; n <= 20; n++) {
  const p = R.previa(c, n, 'vinganca'), e = { hp: 6, estilo: 'defesa', juramento: 'vinganca' };
  if (p.asi) e.asi = n === 4 ? { tipo: 'talento', id: 'mag' } : { tipo: 'atr', a: n < 16 ? 'for' : 'con', b: n < 16 ? 'car' : 'sab' };
  const r = R.subirNivel(c, e); assert(r.ok, n + ' ' + r.msg);
}
assert.strictEqual(R.espacosMax(c).join(), '4,3,3,3,2'); assert.strictEqual(R.aura(c).alcance, 9);
assert(!R.subirNivel(c, { hp: 6 }).ok, 'nível máximo');
const c2 = mk(); ate(c2, 3); const r4 = R.subirNivel(c2, { hp: 6, asi: { tipo: 'talento', id: 'duelista-def' } }); assert(!r4.ok, 'pré-requisito Des 13');
assert(!R.subirNivel(c2, { hp: 6, asi: { tipo: 'atr', a: 'car', b: 'car' } }).ok, 'dois atributos diferentes');
// --- ficha: alcance, proficiências, defesas, desvantagem em perícia ---
assert.strictEqual(R.faixa(R.arma('Machado de Batalha')), '1,5 m');
assert.strictEqual(R.faixa(R.arma('Azagaia')), '1,5 m ou arremesso 9/36 m');
assert.strictEqual(R.faixa(R.arma('Glaive')), '3 m');
assert.strictEqual(R.faixa(R.arma('Arco Longo')), '45/180 m');
assert.deepStrictEqual(R.propriedades(R.arma('Machado de Batalha')), ['Marcial', 'Versátil (1d10)']);
const cf = mk();
assert.deepStrictEqual(R.proficiencias(cf).idiomas.slice(0, 2), ['Comum', 'Élfico'], 'meio-elfo fala Comum e Élfico');
assert(R.defesas(cf).some((d) => d.startsWith('Ancestral Feérico')), 'defesa racial');
cf.inv.push({ id: 999, nome: 'Cota de Malha', tipo: 'armadura', ref: 'Cota de Malha', qtd: 1, eq: true });
assert(R.periciaDesv(cf, 'furtividade') && !R.periciaDesv(cf, 'atletismo'), 'cota de malha: desvantagem só em Furtividade');
console.log('OK: regras passaram');

// --- bolsa em po e valor dos itens do Mestre ---
{
  const c = mk([]);
  c.po = 114; c.moedas = { pp: 10, pc: 5, pl: 1, pe: 2 };
  assert.equal(R.totalPo(c), 114 + 1 + 0.05 + 10 + 1);
  R.addItem(c, { nome: 'Cálice de Selenita', valor: 60, nota: 'da cripta' });
  R.addItem(c, { nome: 'Cálice de Selenita', valor: 60, nota: 'da cripta' });
  assert.equal(c.inv.find(i => i.nome === 'Cálice de Selenita').qtd, 2);
  assert.equal(R.valorItens(c), 120);
}

// --- duração em rodadas (1 rodada = 6 s) ---
assert.deepStrictEqual(['1 rodada', '1 min', '10 min', '1 hora', '8 horas', 'Instantânea', '30 dias'].map(R.rodadasDe), [1, 10, 100, 600, 4800, null, null]);
assert.deepStrictEqual([9, 10, 15, 600].map(R.tempoDe), ['54 s', '1 min', '1 min 30 s', '1 h']);
{
  const v = ate(mk(), 3); R.iniciarCombate(v); v.voto = true; v.votoFim = v.rodada + 10;
  for (let i = 0; i < 9; i++) R.novoTurno(v);
  assert(v.voto, 'Voto ainda vale no 10° turno');
  R.novoTurno(v); assert(!v.voto && v.votoFim === null, 'Voto acaba no início do turno 1 minuto depois');
}
