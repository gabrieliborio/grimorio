// Teste amplo: todas as raças, os três juramentos até o 20, inventário e explicações em cada caso.
const out = []; const ok = (c, m) => { if (!c) out.push('FALHA: ' + m); };
window.onerror = (m, s, l) => { out.push('ERRO JS: ' + m + ' linha ' + l); };
const abas = ['ficha', 'combate', 'magias', 'habil', 'inv', 'desc', 'nivel', 'ajuda'];
const visita = tag => abas.forEach(a => { try { ui.aba = a; render(); } catch (e) { out.push('ERRO ' + tag + ' ' + a + ': ' + e.stack); } });
const explica = tag => ['pv', 'ca', 'ini', 'desloc', 'cd', 'aura', 'prep', 'espacos', 'smite', 'poco', 'conc', 'atq:des', 'dano:des'].forEach(k => { try { A.x(k); A.fecharModal(); } catch (e) { out.push('ERRO ' + tag + ' explicação ' + k + ': ' + e.message); } });
try {
  for (const r of D.racas) {
    try { localStorage.clear(); } catch (e) {}
    C = null; ui.cria = criaDef(); ui.cria.racaId = r.id;
    ui.cria.livres = D.attrs.map(a => a[0]).filter(a => !(r.excluiLivre || []).includes(a)).slice(0, r.livres || 0);
    const jaTem = new Set([...D.antecedentes.find(a => a.id === ui.cria.antId).per, ...(r.pericias || [])]);
    ui.cria.pc = ['atletismo', 'intimidacao'].filter(id => !jaTem.has(id)).concat(['medicina', 'religiao']).slice(0, 2);
    ui.cria.pe = D.pericias.map(p => p[0]).filter(id => !jaTem.has(id) && !ui.cria.pc.includes(id)).slice(0, r.extraPer || 0);
    if (r.talento) { ui.cria.tal = 'resiliente'; ui.cria.talAttr = 'con'; }
    render(); A.criaOk(); ok(C, 'criou ' + r.id); if (!C) continue;
    ok(C.pvAtual === R.maxPV(C), 'PV ' + r.id); visita(r.id); explica(r.id);
  }
  for (const j of ['devocao', 'ancioes', 'vinganca']) {
    try { localStorage.clear(); } catch (e) {}
    ui.cria = criaDef(); ui.cria.pc = ['atletismo', 'intimidacao']; A.criaOk();
    for (let n = 2; n <= 20; n++) {
      const p = R.previa(C, n, j), e = { hp: 6 };
      if (p.estilo) e.estilo = 'defesa'; if (p.juramento) e.juramento = j;
      if (p.asi) e.asi = { tipo: 'atr', a: ['for', 'car', 'con', 'sab', 'des'][D.nivelASI.indexOf(n)] };
      ok(R.subirNivel(C, e).ok, j + ' nível ' + n);
      if ([3, 7, 15, 20].includes(n)) { visita(j + n); explica(j + n); }
    }
    A.descLongo(); A.iniciarCombate(); ui.aba = 'combate'; render();
    const canal = R.caracteristicas(C).find(f => /^Canalizar:/.test(f.nome));
    A.usar(`canalizar:${canal.tipo === 'bonus' ? 'bonus' : 'acao'}:${canal.id}`); ok(C.usos.canalizar === 1, j + ' canalizar');
    A.usar(`canalizar:${canal.tipo === 'bonus' ? 'bonus' : 'acao'}:${canal.id}`); ok(C.usos.canalizar === 1, j + ' canalizar só 1 uso');
    A.encerrarCombate();
  }
  ['arma:Glaive', 'armadura:Placas', 'escudo:Escudo', 'pacote:aventureiro', 'item:Poção de cura'].forEach(v => { ui.aba = 'inv'; render(); document.getElementById('inv-cat').value = v; A.invAdd(); });
  const g = C.inv.find(i => i.nome === 'Glaive'); A.invEq(g.id); ok(!g.eq, 'glaive não cabe com espada + escudo');
  C.inv.filter(i => i.eq && i.tipo !== 'armadura').forEach(i => A.invEq(i.id)); A.invEq(g.id); ok(g.eq, 'glaive com mãos livres');
  A.invDel(g.id); ok(C.inv.includes(g), 'não remove item equipado');
  ui.aba = 'habil'; render(); document.getElementById('cura-pts').value = '10'; A.curaMaos('outro'); ok(usoRestante('cura') === R.poco(C) - 10, 'cura pelas mãos');
  out.push('ok');
} catch (e) { out.push('EXCEÇÃO: ' + e.stack); }
document.body.insertAdjacentHTML('beforeend', '<pre id="resultado">' + out.join('\n') + '\nFIM</pre>');
