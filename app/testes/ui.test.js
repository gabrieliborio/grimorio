// Teste de interface (Chrome headless): criação, combate com regras, todas as explicações ⓘ e todas as abas.
const out = []; const ok = (c, m) => { if (!c) out.push('FALHA: ' + m); };
window.onerror = (m, s, l) => { out.push('ERRO JS: ' + m + ' linha ' + l); };
const abas = ['ficha', 'combate', 'magias', 'habil', 'inv', 'desc', 'nivel', 'ajuda'];
const visita = tag => abas.forEach(a => { try { ui.aba = a; render(); } catch (e) { out.push('ERRO ' + tag + ' aba ' + a + ': ' + e.stack); } });
const todasExplicacoes = tag => {
  const chaves = Object.keys(X).filter(k => !['attr', 'salva', 'per', 'atq', 'dano', 'magia', 'cond', 'estilo'].includes(k));
  D.attrs.forEach(([k]) => chaves.push('attr:' + k, 'salva:' + k)); D.pericias.forEach(([k]) => chaves.push('per:' + k));
  C.inv.filter(i => i.tipo === 'arma').forEach(i => chaves.push('atq:' + i.id, 'dano:' + i.id)); chaves.push('atq:des', 'dano:des');
  M.forEach((m, i) => chaves.push('magia:' + i)); D.condicoes.forEach(([n]) => chaves.push('cond:' + n)); Object.keys(D.estilos).forEach(k => chaves.push('estilo:' + k));
  chaves.forEach(k => { try { A.x(k); const mh = document.getElementById('modal').innerHTML; ok(mh.length > 50, tag + ' explicação vazia ' + k); ok(!mh.includes('undefined'), tag + ' explicação com undefined ' + k); A.fecharModal(); } catch (e) { out.push('ERRO explicação ' + k + ': ' + e.message); } });
  return chaves.length;
};
try {
  try { localStorage.clear(); } catch (e) {}
  C = null; ui.cria = null; render();
  ok(document.getElementById('app').innerHTML.includes('Crie seu Paladino'), 'tela de criação');
  ui.cria = criaDef(); ui.cria.racaId = 'meio-elfo'; ui.cria.livres = ['for', 'con']; ui.cria.pe = ['intuicao', 'percepcao']; ui.cria.pc = ['atletismo', 'intimidacao']; render();
  ok(document.querySelectorAll('input[data-k="pc"]:disabled').length >= 4, 'perícias travam ao chegar em 2');
  ui.cria.pc = ['atletismo']; render(); ok(document.querySelector('input[data-k="pc"][value="intuicao"]').disabled, 'perícia extra da raça bloqueia a mesma na classe');
  ui.cria.pc = ['atletismo', 'intimidacao']; render();
  A.criaOk(); ok(C && C.nivel === 1, 'personagem criado');
  visita('n1'); let n = todasExplicacoes('n1');
  const arma = () => C.inv.find(i => i.tipo === 'arma' && i.eq);
  // combate nível 1
  A.iniciarCombate(); ok(C.emCombate, 'combate iniciado');
  A.atq(arma().id + ':acao'); ok(C.turno.acao && C.turno.ultimo, 'ataque gasta a ação');
  A.atq(arma().id + ':acao'); ok(document.getElementById('toast').className === 'c-lacre', 'segundo ataque bloqueado no nível 1');
  A.resultado('hit'); A.dmg(); ok(C.turno.ultimo.dano, 'dano rolado'); A.dmg(); ok(document.getElementById('toast').innerHTML.includes('já foi rolado'), 'dano só uma vez');
  ui.aba = 'combate'; render();
  ok(document.querySelector('button[disabled][title*="ação"]'), 'botões de ação aparecem bloqueados com o motivo');
  A.novoTurno(); ok(!C.turno.acao, 'novo turno libera ação');
  A.encerrarCombate();
  // sobe de nível até 6 pela tela
  for (let nv = 2; nv <= 6; nv++) {
    ui.aba = 'nivel'; render();
    const p = R.previa(C, nv, 'devocao');
    ui.lv = { hpModo: 'media', estilo: 'duelismo', juramento: 'devocao', asiTipo: 'talento', tal: 'sentinela' };
    render(); A.lvConfirma(); ok(C.nivel === nv, 'subiu para ' + nv);
  }
  // magias: troca bloqueada até descanso longo
  ui.aba = 'magias'; render(); ok(document.getElementById('app').innerHTML.includes('bloqueada'), 'troca de magias bloqueada');
  A.descLongo(); ok(C.trocaLiberada, 'liberada após descanso longo');
  ui.aba = 'magias'; A.modoPrep(); render();
  ['Bênção', 'Escudo da Fé', 'Curar Ferimentos', 'Comando', 'Ajuda', 'Restauração Menor'].forEach(nm => { const el = document.querySelector(`input[data-c="prep"][data-p="${M.findIndex(m => m.n === nm)}"]`); if (el && !el.disabled) { el.checked = true; A.prep(nm, el); } });
  ok(C.preparadas.length === R.preparadasMax(C), 'preparou até o limite: ' + C.preparadas.length);
  ok(document.querySelectorAll('input[data-c="prep"]:disabled').length > 0, 'caixas travam no limite');
  A.modoPrep(); ok(!C.trocaLiberada, 'concluir trava a troca');
  // combate nível 6: magia com ação bônus bloqueia outra magia
  A.iniciarCombate();
  const ef = M.findIndex(m => m.n === 'Escudo da Fé'), be = M.findIndex(m => m.n === 'Bênção');
  A.castSlot(ef + ':1'); ok(C.turno.bonus && C.turno.magiaBonus, 'Escudo da Fé gasta ação bônus');
  A.castSlot(be + ':1'); ok(C.concentracao === 'Escudo da Fé', 'Bênção bloqueada no mesmo turno');
  A.atq(arma().id + ':acao'); A.resultado('hit'); A.smite(); ok(C.turno.ultimo.smite, 'Destruição Divina após acerto');
  A.smite(); ok(document.getElementById('toast').innerHTML.includes('uma por acerto'), 'uma Destruição por acerto');
  A.atq(arma().id + ':acao'); ok(C.turno.ataquesRest === 0, 'segundo ataque do Ataque Extra');
  A.atq(arma().id + ':acao'); ok(document.getElementById('toast').className === 'c-lacre', 'terceiro ataque bloqueado');
  A.atqMesa(arma().id + ':reacao:crit'); ok(C.turno.reacao && C.turno.ultimo.crit, 'ataque de reação registrado na mesa');
  A.mover('4.5'); A.mover('4.5'); A.mover('1.5'); ok(C.turno.mov === 9, 'não passa do deslocamento');
  ui.aba = 'inv'; render(); const pl = R.addItem(C, { nome: 'Placas', tipo: 'armadura', ref: 'Placas' }); A.invEq(pl.id); ok(!pl.eq, 'armadura não troca em combate');
  A.descLongo(); ok(C.emCombate, 'descanso bloqueado em combate');
  // Duelismo: escudo ok; segunda arma desliga o +2 e o inventário avisa
  A.encerrarCombate(); C.estilo = 'duelismo'; const esc2 = C.inv.find(i => i.tipo === 'escudo'); if (esc2 && esc2.eq) R.equipar(C, esc2.id);
  const az = C.inv.find(i => i.nome === 'Azagaia'); if (az) { R.equipar(C, az.id); ui.aba = 'inv'; render(); ok(document.getElementById('app').innerHTML.includes('Duelismo desligado'), 'aviso de Duelismo desligado'); R.equipar(C, az.id); }
  A.iniciarCombate();
  A.encerrarCombate();
  visita('n6'); n += todasExplicacoes('n6');
  // 0 PV: ações bloqueadas, testes contra a morte
  A.iniciarCombate(); ui.aba = 'ficha'; render(); document.getElementById('pv-n').value = '200'; A.dano();
  ok(C.morte.f === 3 || C.pvAtual === 0, 'caiu');
  out.push('explicações abertas: ' + n + ' · nível ' + C.nivel);
} catch (e) { out.push('EXCEÇÃO: ' + e.stack); }
document.body.insertAdjacentHTML('beforeend', '<pre id="resultado">' + out.join('\n') + '\nFIM</pre>');
