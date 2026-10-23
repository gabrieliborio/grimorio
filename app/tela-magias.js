// Telas: Magias e Habilidades.
const TAGS = { suporte: 'Apoio', dano: 'Dano', cura: 'Cura', controle: 'Controle', defesa: 'Defesa', utilidade: 'Utilidade', smite: 'Destruição (magia)' };

function magiaLinha(m, opts = {}) {
  const idx = M.indexOf(m);
  const livres = R.espacosMax(C).map((mx, i) => mx - C.espacosUsados[i]);
  let cast = '';
  if (ui.cast === idx) {
    const aviso = m.c && C.concentracao && C.concentracao !== m.n ? `<div class="motivo aviso"><i data-ico="alert"></i> Conjurar ${esc(m.n)} encerra sua concentração em <b>${esc(C.concentracao)}</b> (só dá para manter uma). ${ix('conc')}</div>` : '';
    const bt = livres.map((l, i) => (i + 1 >= m.l ? btnRegra(`${i + 1}° (${l} livre${l === 1 ? '' : 's'})`, 'castSlot', `${idx}:${i + 1}`, R.podeConjurar(C, m, i + 1), 'peq') : '')).join(' ');
    cast = `${aviso}<div class="linha" style="margin-top:6px">Gastar espaço de: ${bt} ${ix('espacos')}</div>`;
  }
  const quando = m.f !== 'P' ? chip({ D: 'Devoção', A: 'Anciões', V: 'Vingança', AV: 'Anciões/Vingança' }[m.f], 'magia') : '';
  let botoes;
  if (opts.prep) {
    const marcada = C.preparadas.includes(m.n), cheio = C.preparadas.length >= R.preparadasMax(C);
    botoes = `<label class="linha"><input type="checkbox" data-c="prep" data-p="${idx}" ${marcada ? 'checked' : ''} ${!marcada && cheio ? 'disabled' : ''}> Preparar</label>`;
  } else {
    const algum = livres.some((l, i) => i + 1 >= m.l && R.podeConjurar(C, m, i + 1).ok);
    const motivo = algum ? null : (livres.findIndex((l, i) => i + 1 >= m.l && l > 0) < 0 ? { ok: false, msg: `Sem espaços de ${m.l}° nível ou maior livres.` } : R.podeConjurar(C, m, Math.max(m.l, livres.findIndex((l, i) => i + 1 >= m.l && l > 0) + 1)));
    botoes = algum ? `<button class="btn peq" data-a="abrirCast" data-p="${idx}">${ui.cast === idx ? 'Fechar' : 'Conjurar'}</button>` : btnRegra('Conjurar', '', '', motivo, 'peq');
  }
  return `<div class="item"><div><b>${esc(m.n)}</b> ${ix('magia:' + idx)} ${chip(m.l + '°')} ${chip(m.tempo)} ${m.c ? chip('Concentração', 'magia') : ''} ${m.rec ? '<span class="indicado" title="Indicado para paladinos"><i data-ico="star"></i><span class="sr">indicado</span></span>' : ''} ${quando}
    <div class="peq mut">${esc(m.a)} · ${esc(m.d)} · ${TAGS[m.tag] || ''}</div><div>${esc(m.s)}</div>${cast}</div><div>${botoes}</div></div>`;
}

A.abrirCast = p => { ui.cast = ui.cast === +p ? null : +p; render(); };
A.castSlot = p => {
  const [i, s] = p.split(':').map(Number), m = M[i];
  const r = R.conjurar(C, m.n, s);
  if (!r.ok) return bloq(r);
  ui.cast = null;
  let msg = `<i data-ico="spark"></i> ${r.msg}${r.aviso ? '<br>' + esc(r.aviso) : ''}`;
  if (m.smite) msg += '<br>Agora ataque: o efeito acontece no próximo acerto' + (m.smite.alvo === 'corpo' ? ' corpo a corpo.' : ' com arma.');
  if (m.n === 'Curar Ferimentos') msg += `<br>Cura: <b>${s}d8 ${sn(R.m(C, 'car'))}</b> PV (1d8 + Carisma, +1d8 por nível acima do 1°).`;
  if (m.n === 'Ajuda') msg += `<br>+${5 * (s - 1)} PV máximos e atuais em até 3 criaturas por 8 horas.`;
  if (m.c) msg += `<br><i data-ico="eye"></i> Concentração: se sofrer dano, teste de Constituição. ${ix('conc')}`;
  if (C.emCombate) msg += `<br><span class="peq">Gastou sua ${m.t === 'ação' ? 'ação' : 'ação bônus'} deste turno.</span>`;
  toast(msg); fim();
};
A.prep = (v, el) => {
  const m = M[+el.dataset.p];
  if (!R.podeTrocar()) { render(); return bloq({ msg: 'Você só troca as magias preparadas depois de um descanso longo.' }); }
  if (el.checked) {
    if (C.preparadas.length >= R.preparadasMax(C)) { render(); return bloq({ msg: `Seu limite é ${R.preparadasMax(C)} magias. Desmarque uma antes.` }); }
    C.preparadas.push(m.n);
  } else C.preparadas = C.preparadas.filter(n => n !== m.n);
  fim();
};
R.podeTrocar = () => C.trocaLiberada && !C.emCombate;
A.modoPrep = () => { if (ui.prep) C.trocaLiberada = false; ui.prep = !ui.prep; fim(); };
A.liberarTroca = () => { C.trocaLiberada = true; ui.prep = true; fim(); };
A.filtro = v => { ui.filtro = v; render(); };
A.slot = p => {
  const [l, i] = p.split(':').map(Number), mx = R.espacosMax(C)[l - 1], usados = C.espacosUsados[l - 1];
  const livre = i < mx - usados; // hexágono cheio = espaço livre
  C.espacosUsados[l - 1] = Math.max(0, Math.min(mx, usados + (livre ? 1 : -1)));
  fim();
};

TELAS.magias = () => {
  if (C.nivel < 2) return '<div class="card info"><h3>Magias chegam no nível 2</h3><p>O paladino começa a conjurar no nível 2. Até lá, use suas armas, Cura pelas Mãos e Sentido Divino. Quando subir de nível, esta aba mostrará seus espaços e as magias que você pode preparar.</p></div>';
  const max = R.espacosMax(C);
  let h = `<div class="card"><h3>Espaços de magia ${ix('espacos')}</h3><p class="peq mut">Hexágono cheio = espaço livre; vazado = gasto. O app gasta sozinho quando você conjura ou usa a Destruição Divina; toque num hexágono só para corrigir algo feito fora do app. Voltam no descanso longo.</p>`;
  max.forEach((m, i) => {
    const livres = m - C.espacosUsados[i];
    h += `<div class="linha" style="margin:6px 0"><b style="width:70px">${i + 1}° nível</b><span class="pips">${Array.from({ length: m }, (_, j) => pip(j < livres ? 'magia' : 'magia usado', 'slot', `${i + 1}:${j}`)).join('')}</span><span class="mut">${livres}/${m} livres</span></div>`;
  });
  h += '</div>';
  if (C.concentracao) h += `<div class="card magia"><i data-ico="eye"></i> Concentrado em <b>${esc(C.concentracao)}</b> ${ix('conc')} <button class="btn peq" data-a="pararConc">Parar</button></div>`;
  if (C.emCombate) h += `<div class="card info peq"><i data-ico="sword"></i> Em combate: conjurar gasta a ação ou a ação bônus do turno, e magias que levam 1 minuto ou mais ficam bloqueadas. ${ix('bonus')}</div>`;
  const jur = R.magiasJuramento(C).map(R.magia).filter(Boolean);
  const maxP = R.preparadasMax(C);
  h += `<h2>Magias preparadas <span class="mut peq">${C.preparadas.length}/${maxP}</span> ${ix('prep')}</h2>`;
  const pode = R.podeTrocar();
  h += `<div class="card"><p class="peq mut">Você prepara até ${maxP} magias (Carisma ${sn(R.m(C, 'car'))} + metade do nível). Só pode trocar a lista ao terminar um descanso longo. As magias do juramento ficam sempre preparadas e não contam.</p>
    ${pode ? `<button class="btn ${ui.prep ? 'p' : ''}" data-a="modoPrep">${ui.prep ? 'Concluir escolha' : 'Escolher magias preparadas'}</button>`
    : `<div class="motivo"><i data-ico="lock"></i> ${C.emCombate ? 'Não dá para trocar magias durante o combate.' : 'A troca de magias está bloqueada até o próximo descanso longo.'}</div>${C.emCombate ? '' : '<button class="btn peq" data-a="liberarTroca">O Mestre liberou a troca agora</button>'}`}</div>`;
  if (ui.prep && pode) {
    const tags = ['todas', ...Object.keys(TAGS)];
    h += `<div class="card"><div class="linha">Filtrar: <select data-c="filtro">${tags.map(t => `<option value="${t}" ${ui.filtro === t ? 'selected' : ''}>${t === 'todas' ? 'Todas' : TAGS[t]}</option>`).join('')}</select><span class="peq mut"><span class="indicado" title="Indicado para paladinos"><i data-ico="star"></i><span class="sr">indicado</span></span> = boa para iniciantes. ${C.preparadas.length >= maxP ? '<b>Limite atingido</b>: desmarque uma para escolher outra.' : `Faltam ${maxP - C.preparadas.length}.`}</span></div>`;
    const lista = R.listaPaladino(C).filter(m => ui.filtro === 'todas' || m.tag === ui.filtro);
    for (let l = 1; l <= R.maiorEspaco(C); l++) {
      const g = lista.filter(m => m.l === l);
      if (g.length) h += `<div class="sec">${l}° nível</div>` + g.map(m => magiaLinha(m, { prep: true })).join('');
    }
    h += `<p class="peq mut">Você só pode preparar magias de níveis em que tem espaços (até ${R.maiorEspaco(C)}° agora).</p></div>`;
  } else {
    const pre = C.preparadas.map(R.magia).filter(Boolean);
    h += '<div class="card">' + (pre.length ? pre.map(m => magiaLinha(m)).join('') : '<p class="mut">Nenhuma magia preparada. Depois do próximo descanso longo, escolha até ' + maxP + '. Sugestão: <span class="indicado" title="Indicado para paladinos"><i data-ico="star"></i><span class="sr">indicado</span></span> Bênção, Escudo da Fé, Curar Ferimentos, Comando.</p>') + '</div>';
  }
  if (jur.length) h += '<h2>Magias do juramento (sempre preparadas)</h2><div class="card">' + jur.map(m => magiaLinha(m)).join('') + '</div>';
  return h;
};

// ---------- HABILIDADES ----------
function recursoCard(nome, k, desc, x) {
  const mx = R.usosMax(C, k), us = C.usos[k] || 0;
  return `<div class="item"><div><b>${nome}</b> ${x ? ix(x) : ''}<div class="peq mut">${desc}</div></div><div><span class="pips">${Array.from({ length: mx }, (_, j) => pip(j < mx - us ? '' : 'usado', 'uso', `${k}:${j}`)).join('')}</span></div></div>`;
}
A.uso = p => {
  const [k, j] = p.split(':'), mx = R.usosMax(C, k), us = C.usos[k] || 0, livre = +j < mx - us;
  C.usos[k] = Math.max(0, Math.min(mx, us + (livre ? 1 : -1))); fim();
};
A.cntAdd = () => {
  const nome = document.getElementById('cnt-nome').value.trim(), max = parseInt(document.getElementById('cnt-max').value, 10), rec = document.getElementById('cnt-rec').value;
  if (!nome || !(max > 0)) return toast('Dê um nome e uma quantidade.');
  C.contadores.push({ nome, max, rec, usado: 0 }); fim();
};
A.cntPip = p => { const [i, j] = p.split(':').map(Number), c = C.contadores[i], livre = j < c.max - c.usado; c.usado += livre ? 1 : -1; fim(); };
A.cntDel = i => { C.contadores.splice(+i, 1); fim(); };

TELAS.habil = () => {
  let h = `<h2>Recursos (o que gasta e volta)</h2><div class="card">
    <div class="item"><div><b>Cura pelas Mãos</b> ${ix('poco')}<div class="peq mut">Poço de ${R.poco(C)} pontos (nível × 5). ${C.emCombate ? 'Em combate gasta sua ação.' : ''}</div>
    <div class="linha" style="margin-top:6px"><input type="number" id="cura-pts" min="1" max="${usoRestante('cura')}" placeholder="pontos">${btnRegra('Curar outra criatura', 'curaMaos', 'outro', chkCura(1), 'peq')}${btnRegra('Curar a mim', 'curaMaos', 'eu', chkCura(1), 'peq')}${btnRegra('Remover doença/veneno (5)', 'curaMaos', 'limpar', chkCura(5), 'peq')}</div></div>
    <div class="c"><div class="pv">${usoRestante('cura')}</div><div class="peq mut">de ${R.poco(C)}</div></div></div>`;
  h += recursoCard('Sentido Divino', 'sentido', 'Volta no descanso longo. Use pela aba Combate (gasta a ação).', 'sentido');
  if (C.nivel >= 3) h += recursoCard('Canalizar Divindade', 'canalizar', 'Volta no descanso curto ou longo. Use pela aba Combate.', 'canalizar');
  if (C.nivel >= 14) h += recursoCard('Toque Purificador', 'toque', 'Volta no descanso longo.', 'toque');
  if (C.nivel >= 15 && C.juramento === 'ancioes') h += recursoCard('Sentinela Imortal', 'sentinela', 'Ao cair a 0 PV, fica com 1 PV. Volta no descanso longo.');
  if (C.nivel >= 20 && C.juramento) h += recursoCard(D.juramentos[C.juramento].feats.find(f => f.nv === 20).nome, 'capstone', 'Transformação final do juramento. Volta no descanso longo.');
  h += '<p class="peq mut">Os hexágonos são marcados sozinhas quando você usa pela aba Combate. Toque só para corrigir algo feito fora do app.</p></div>';
  h += '<h2>Meus contadores</h2><div class="card"><p class="peq mut">Para coisas da raça, de itens ou do Mestre (ex.: poção, sopro de dragão, talento Sortudo).</p>';
  C.contadores.forEach((c, i) => { h += `<div class="item"><div><b>${esc(c.nome)}</b> <span class="peq mut">volta no descanso ${c.rec}</span></div><div class="linha"><span class="pips">${Array.from({ length: c.max }, (_, j) => pip(j < c.max - c.usado ? '' : 'usado', 'cntPip', `${i}:${j}`)).join('')}</span><button class="btn peq" data-a="cntDel" data-p="${i}">✕</button></div></div>`; });
  h += `<div class="linha" style="margin-top:8px"><input type="text" id="cnt-nome" placeholder="nome"><input type="number" id="cnt-max" min="1" value="1"><select id="cnt-rec"><option value="longo">descanso longo</option><option value="curto">descanso curto</option></select><button class="btn" data-a="cntAdd">Adicionar</button></div></div>`;
  const cs = R.caracteristicas(C);
  const grupos = [['acao', 'Ações'], ['bonus', 'Ação bônus'], ['reacao', 'Reações'], ['livre', 'Livres'], ['passiva', 'Passivas (funcionam sozinhas)']];
  const xmap = { sentido: 'sentido', cura: 'poco', smite: 'smite', aura: 'aura', extra: 'ataques', canalizar: 'canalizar', toque: 'toque', conjuracao: 'prep', 'arma-sag': 'armaSag', voto: 'voto' };
  h += '<h2>Suas habilidades</h2>';
  grupos.forEach(([t, nome]) => {
    const g = cs.filter(f => f.tipo === t || (t === 'passiva' && f.tipo === 'escolha'));
    if (!g.length) return;
    h += `<div class="card"><div class="sec" style="margin-top:0">${nome} ${t === 'acao' || t === 'bonus' || t === 'reacao' ? ix(t) : ''}</div>${g.map(f => `<div class="item"><div><b>${esc(f.nome)}</b> ${xmap[f.id] ? ix(xmap[f.id]) : ''} ${chip('nível ' + f.nv)} <span class="peq mut">${esc(f.fonte)}</span><div class="peq">${esc(f.desc)}</div>${f.id === 'estilo' && C.estilo ? `<div class="peq"><b>${esc(D.estilos[C.estilo].nome)}:</b> ${esc(D.estilos[C.estilo].desc)}</div>` : ''}</div></div>`).join('')}</div>`;
  });
  const raca = R.raca(C), ant = R.ant(C);
  h += `<h2>Raça e antecedente</h2><div class="card"><b>${esc(raca.nome)}</b><ul>${raca.tracos.map(t => `<li>${esc(t)}</li>`).join('')}</ul><b>Antecedente: ${esc(ant.nome)}</b> — ${esc(ant.car)}<div class="peq">${esc(ant.cd)}</div></div>`;
  if (C.talentos.length) h += '<h2>Talentos</h2><div class="card">' + C.talentos.map(id => { const t = D.talentos.find(x => x.id === id); return `<div class="item"><div><b>${esc(t.nome)}</b><div class="peq">${esc(t.desc)}</div></div></div>`; }).join('') + '</div>';
  const fut = R.futuras(C);
  if (fut.length) h += '<h2>Vem por aí</h2><div class="card">' + fut.map(f => `<div class="item off"><div><b>${esc(f.nome)}</b> ${chip('nível ' + f.nv)}<div class="peq">${esc(f.desc)}</div></div></div>`).join('') + '</div>';
  return h;
};
