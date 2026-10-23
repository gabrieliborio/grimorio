// Telas: Inventário, Descanso, Subir de nível e Ajuda.

// ---------- INVENTÁRIO ----------
function itemInv(i) {
  let extra = '', bt = '';
  if (i.tipo === 'arma' && R.arma(i.ref)) {
    const ap = R.ataquePartes(C, i), dp = R.danoPartes(C, i), W = R.arma(i.ref);
    extra = `<div class="peq mut">Ataque ${sn(ap.total)} ${ix('atq:' + i.id)} · dano ${dp.dados[0].dado} ${sn(dp.fixos.reduce((s, f) => s + f[1], 0))} ${dp.tipo} ${ix('dano:' + i.id)} · ocupa ${R.maosItem(i)} mão(s)${W.pes ? ' · pesada' : ''}${W.alc ? ' · alcance 3 m' : ''}${W.acu ? ' · acuidade' : ''}${W.leve ? ' · leve' : ''}</div>`;
    if (C.estilo === 'duelismo' && i.eq && W.c && R.maosItem(i) === 1 && R.equipados(C, 'arma').length > 1) extra += '<div class="motivo">Duelismo desligado: você empunha outra arma. Guarde-a para ganhar +2 de dano.</div>';
  }
  if (i.tipo === 'armadura' && R.armadura(i.ref)) { const a = R.armadura(i.ref); extra = `<div class="peq mut">Armadura ${a.cat} · CA ${a.ca}${a.des === 'full' ? ' + Des' : a.des === 'max2' ? ' + Des (máx. 2)' : ''}${a.forca ? ' · pede Força ' + a.forca : ''}</div>`; }
  if (i.tipo === 'escudo') extra = '<div class="peq mut">+2 na CA (ocupa uma mão)</div>';
  if (['arma', 'armadura', 'escudo'].includes(i.tipo)) bt = `<button class="btn peq ${i.eq ? 'p' : ''}" data-a="invEq" data-p="${i.id}">${i.eq ? 'Equipado <i data-ico="check"></i>' : 'Equipar'}</button>`;
  return `<div class="item"><div><b>${esc(i.nome)}</b> ${i.tipo !== 'item' ? chip(i.tipo) : ''}${extra}</div>
    <div class="linha" style="justify-content:flex-end">${bt}<button class="btn peq" data-a="invQtd" data-p="${i.id}:-1">−</button><b>${i.qtd}</b><button class="btn peq" data-a="invQtd" data-p="${i.id}:1">+</button><button class="btn peq mal" data-a="invDel" data-p="${i.id}">✕</button></div></div>`;
}
TELAS.inv = () => {
  const ca = R.ca(C);
  let h = `<div class="grade">${stat('ca', ca.valor, 'CA atual', esc(ca.nome))}<div class="stat"><div class="k">Mãos ocupadas</div><div class="v">${R.maosUsadas(C)}/2</div></div>
    <div class="stat"><div class="k">Ouro (po)</div><input type="number" value="${C.po}" data-c="po" style="width:90px;text-align:center"></div></div>`;
  if (ca.avisos.length) h += `<div class="card info peq">${ca.avisos.map(esc).join('<br>')}</div>`;
  h += `<div class="card info peq">Regras de equipar: você tem 2 mãos (escudo ocupa 1; armas de duas mãos ocupam 2). Só uma armadura por vez. ${C.emCombate ? '<b>Em combate:</b> sacar ou guardar uma arma usa a interação grátis do turno (a segunda custa sua ação); escudo custa 1 ação; armadura não dá para trocar.' : 'Fora de combate, trocar é livre (armadura pesada leva 10 minutos para vestir).'} ${ix('objeto')}</div>`;
  const grupos = [['arma', 'Armas'], ['armadura', 'Armaduras'], ['escudo', 'Escudos'], ['item', 'Itens e equipamento']];
  grupos.forEach(([t, n]) => {
    const g = C.inv.filter(i => i.tipo === t);
    if (g.length) h += `<h2>${n}</h2><div class="card">${g.map(itemInv).join('')}</div>`;
  });
  h += `<h2>Adicionar item</h2><div class="card"><div class="linha"><select id="inv-cat">
    <optgroup label="Armas">${D.armas.map(a => `<option value="arma:${a.n}">${a.n} (${a.dano})</option>`).join('')}</optgroup>
    <optgroup label="Armaduras">${D.armaduras.map(a => `<option value="armadura:${a.n}">${a.n} (CA ${a.ca})</option>`).join('')}<option value="escudo:Escudo">Escudo (+2 CA)</option></optgroup>
    <optgroup label="Pacotes"><option value="pacote:sacerdote">Pacote de sacerdote</option><option value="pacote:aventureiro">Pacote de aventureiro</option></optgroup>
    <optgroup label="Itens comuns">${D.itensComuns.map(n => `<option value="item:${n}">${n}</option>`).join('')}</optgroup></select>
    <input type="number" id="inv-qtd" value="1" min="1"><button class="btn p" data-a="invAdd">Adicionar</button></div>
    <div class="linha" style="margin-top:8px"><input type="text" id="inv-livre" placeholder="ou digite um item (ex.: Poção de cura)"><button class="btn" data-a="invLivre">Adicionar texto livre</button></div></div>`;
  return h;
};
A.po = v => { C.po = Math.max(0, parseInt(v, 10) || 0); fim(); };
A.invEq = id => { const r = R.equipar(C, +id); if (!r.ok) return bloq(r); toast(r.msg); fim(); };
A.invQtd = p => { const [id, d] = p.split(':'), it = C.inv.find(i => i.id === +id); if (it.qtd + +d <= 0 && it.eq) return bloq({ msg: 'Guarde (desequipe) o item antes de removê-lo.' }); it.qtd += +d; if (it.qtd <= 0) C.inv = C.inv.filter(i => i !== it); fim(); };
A.invDel = id => { const it = C.inv.find(i => i.id === +id); if (it && it.eq) return bloq({ msg: 'Guarde (desequipe) o item antes de removê-lo.' }); C.inv = C.inv.filter(i => i.id !== +id); fim(); };
A.invAdd = () => {
  const [tipo, nome] = document.getElementById('inv-cat').value.split(':'), qtd = Math.max(1, parseInt(document.getElementById('inv-qtd').value, 10) || 1);
  if (tipo === 'pacote') D.pacotes[nome].forEach(n => R.addItem(C, { nome: n, tipo: 'item' }));
  else if (tipo === 'item') R.addItem(C, { nome, tipo: 'item', qtd });
  else R.addItem(C, { nome, tipo, ref: tipo === 'escudo' ? null : nome, qtd });
  fim();
};
A.invLivre = () => { const n = document.getElementById('inv-livre').value.trim(); if (n) { R.addItem(C, { nome: n, tipo: 'item' }); fim(); } };

// ---------- DESCANSO ----------
TELAS.desc = () => {
  const max = R.maxPV(C);
  return `<div class="card"><h3>Descanso curto (1 hora)</h3><ul class="peq"><li>Recupera <b>Canalizar Divindade</b>${C.contadores.some(x => x.rec === 'curto') ? ' e seus contadores de descanso curto' : ''}.</li>
    <li>Você pode gastar <b>Dados de Vida</b> para curar: d10 + Constituição (${sn(R.m(C, 'con'))}) cada.</li></ul>
    <p>Dados de Vida disponíveis: <b>${C.nivel - C.dvGastos}</b> de ${C.nivel} ${ix('dv')} · PV: ${C.pvAtual}/${max}</p>
    <div class="linha">${btnRegra('Gastar 1 Dado de Vida', 'gastarDV', '', C.emCombate ? { ok: false, msg: 'Só durante um descanso curto (fora do combate).' } : C.dvGastos >= C.nivel ? { ok: false, msg: 'Sem Dados de Vida sobrando.' } : C.pvAtual >= max ? { ok: false, msg: 'Seus PV já estão no máximo.' } : R.morto(C) ? { ok: false, msg: 'Personagem morto.' } : { ok: true })}
    ${btnRegra('Terminar descanso curto', 'descCurto', '', C.emCombate ? { ok: false, msg: 'Não dá para descansar no meio do combate.' } : { ok: true })}</div></div>
    <div class="card"><h3>Descanso longo (8 horas)</h3><ul class="peq"><li>Recupera <b>todos os PV</b>, <b>todos os espaços de magia</b>, Cura pelas Mãos, Sentido Divino, Canalizar Divindade e outros usos.</li>
    <li>Recupera metade dos seus Dados de Vida; reduz 1 nível de exaustão.</li><li>É o momento de <b>trocar as magias preparadas</b> (aba Magias).</li><li>Só 1 descanso longo por 24 horas.</li></ul>
    ${btnRegra('Terminar descanso longo', 'descLongo', '', C.emCombate ? { ok: false, msg: 'Não dá para descansar no meio do combate.' } : R.morto(C) ? { ok: false, msg: 'Personagem morto não descansa.' } : C.pvAtual === 0 ? { ok: false, msg: 'Regra: é preciso ter pelo menos 1 PV no início do descanso longo.' } : { ok: true }, 'p')}</div>`;
};
A.gastarDV = () => { const r = R.gastarDV(C); if (!r.ok) return bloq(r); toast(`<i data-ico="dice"></i> Dado de Vida: d10 [${r.rolagem}] ${sn(R.m(C, 'con'))} (Constituição) = <b>${r.cura}</b> PV curados. Agora: ${C.pvAtual}/${R.maxPV(C)}.`); fim(); };
A.descCurto = () => { const r = R.descansoCurto(C); if (!r.ok) return bloq(r); toast('<i data-ico="goblet"></i> Descanso curto: Canalizar Divindade recuperado.'); fim(); };
A.descLongo = () => { const r = R.descansoLongo(C); if (!r.ok) return bloq(r); toast('<i data-ico="moon"></i> Descanso longo: tudo recuperado! Agora você pode <b>trocar suas magias preparadas</b> (aba Magias) e conjurar <b>Ajuda</b> no grupo.'); fim(); };

// ---------- SUBIR DE NÍVEL ----------
function linhaMudanca(txt) { return `<li>${txt}</li>`; }
TELAS.nivel = () => {
  let h = '';
  if (ui.pos) h += `<div class="card dest"><h3 class="com-selo"><span class="hex sm"><i data-emb="trofeu"></i></span> ${esc(ui.pos.msg)}</h3><ul>${ui.pos.passos.map(linhaMudanca).join('')}</ul><div class="linha"><button class="btn p" data-a="aba" data-p="magias">Ir para Magias</button><button class="btn" data-a="fechaPos">Entendi</button></div></div>`;
  if (C.nivel >= 20) return h + '<div class="card">Você está no nível máximo (20).</div>';
  if (C.emCombate) return h + '<div class="card aviso"><i data-ico="lock"></i> Não dá para subir de nível no meio do combate. Encerre o combate na aba Combate.</div>';
  const nv = C.nivel + 1, L = ui.lv, need = D.xp[C.nivel];
  const p = R.previa(C, nv, L.juramento);
  h += `<div class="card ${C.xp >= need ? 'dest' : 'info'}"><b>Próximo: nível ${nv}.</b> Você tem ${C.xp} XP; precisa de ${need}. ${C.xp >= need ? '<i data-ico="check"></i> Pode subir!' : 'Ainda faltam ' + (need - C.xp) + ' XP. (Se o Mestre disser que você subiu, pode continuar mesmo assim.)'}</div>`;
  h += '<h2>O que você ganha</h2><div class="card"><ul>';
  h += linhaMudanca(`Pontos de vida: +${L.hpModo === 'rolar' ? (L.hpRoll || '?') : 6} + Constituição (${sn(R.m(C, 'con'))}) por nível`);
  if (p.prof !== R.prof(C.nivel)) h += linhaMudanca(`Bônus de proficiência sobe para <b>${sn(p.prof)}</b>`);
  p.feats.forEach(f => { h += linhaMudanca(`<b>${esc(f.nome)}</b> <span class="mut">(${esc(f.fonte)})</span>: ${esc(f.desc)}`); });
  if (p.slotsDepois.join() !== p.slotsAntes.join()) h += linhaMudanca(`Espaços de magia: <b>${p.slotsDepois.map((x, i) => `${x}×${i + 1}°`).join(', ')}</b> (antes: ${p.slotsAntes.length ? p.slotsAntes.map((x, i) => `${x}×${i + 1}°`).join(', ') : 'nenhum'})`);
  if (p.prepDepois !== p.prepAntes) h += linhaMudanca(`Magias preparadas: <b>${p.prepAntes} → ${p.prepDepois}</b>`);
  if (p.magiasJur.length) h += linhaMudanca(`Magias do juramento (sempre preparadas): <b>${p.magiasJur.map(esc).join(', ')}</b>`);
  if (p.novasListas) h += linhaMudanca(`Você poderá preparar magias de <b>${p.novasListas}° nível</b>!`);
  if (nv === 5) h += linhaMudanca('Você passa a atacar <b>2 vezes</b> por ação.');
  h += '</ul></div>';
  // PV
  h += `<h2>1. Pontos de vida ${ix('pvnivel')}</h2><div class="card"><label class="opcao ${L.hpModo !== 'rolar' ? 'on' : ''}"><input type="radio" name="hpm" data-c="lvSet" data-k="hpModo" value="media" ${L.hpModo !== 'rolar' ? 'checked' : ''}> <b>Valor fixo (6)</b> — simples e seguro</label>
    <label class="opcao ${L.hpModo === 'rolar' ? 'on' : ''}"><input type="radio" name="hpm" data-c="lvSet" data-k="hpModo" value="rolar" ${L.hpModo === 'rolar' ? 'checked' : ''}> <b>Rolar 1d10</b> ${L.hpModo === 'rolar' ? `<button class="btn peq" data-a="lvRolar">Rolar</button> ${L.hpRoll ? 'Resultado: <b>' + L.hpRoll + '</b>' : ''}` : ''}</label></div>`;
  let n = 2;
  if (p.estilo) {
    h += `<h2>${n++}. Estilo de Luta</h2><div class="card"><p class="peq mut">Escolha 1. Se tiver dúvida, escolha <b>Defesa</b>.</p>` +
      Object.entries(D.estilos).map(([k, e]) => `<label class="opcao ${L.estilo === k ? 'on' : ''}"><input type="radio" name="est" data-c="lvSet" data-k="estilo" value="${k}" ${L.estilo === k ? 'checked' : ''}><b>${e.nome}</b><div class="peq">${e.desc}</div><div class="peq mut">Boa se: ${e.quando}</div></label>`).join('') + '</div>';
  }
  if (p.juramento) {
    h += `<h2>${n++}. Juramento Sagrado</h2><div class="card"><p class="peq mut">Define sua história e seus poderes. Para iniciantes, <b>Devoção</b> é o mais direto.</p>` +
      Object.entries(D.juramentos).map(([k, j]) => `<label class="opcao ${L.juramento === k ? 'on' : ''}"><input type="radio" name="jur" data-c="lvSet" data-k="juramento" value="${k}" ${L.juramento === k ? 'checked' : ''}><b>${j.nome}</b><div class="peq">${j.resumo}</div>
      <div class="peq mut">Magias sempre prontas (nv 3): ${j.magias[3].join(', ')}</div><div class="peq mut">Dogmas: ${j.dogmas.map(esc).join(' · ')}</div></label>`).join('') + '</div>';
  }
  if (p.asi) {
    const tp = L.asiTipo || 'atr';
    h += `<h2>${n++}. Aumento de atributo ou talento ${ix('asi')}</h2><div class="card"><div class="linha"><label><input type="radio" name="asit" data-c="lvSet" data-k="asiTipo" value="atr" ${tp === 'atr' ? 'checked' : ''}> Aumentar atributos</label><label><input type="radio" name="asit" data-c="lvSet" data-k="asiTipo" value="talento" ${tp === 'talento' ? 'checked' : ''}> Escolher um talento</label></div>`;
    if (tp === 'atr') {
      const pts = L.pts || '2', inc = pts === '2' ? 2 : 1;
      const op = (sel, excl) => D.attrs.map(([k, nm]) => { const nao = C.atr[k] + inc > 20 || k === excl; return `<option value="${k}" ${sel === k ? 'selected' : ''} ${nao ? 'disabled' : ''}>${nm} (${C.atr[k]} → ${Math.min(20, C.atr[k] + inc)})${C.atr[k] + inc > 20 ? ' — passaria de 20' : ''}</option>`; }).join('');
      h += `<div class="linha" style="margin-top:8px"><label><input type="radio" name="pts" data-c="lvSet" data-k="pts" value="2" ${pts === '2' ? 'checked' : ''}> +2 em um atributo</label><label><input type="radio" name="pts" data-c="lvSet" data-k="pts" value="11" ${pts === '11' ? 'checked' : ''}> +1 em dois atributos</label></div>
        <div class="linha" style="margin-top:8px"><select data-c="lvSet" data-k="a"><option value="">escolha…</option>${op(L.a, pts === '11' ? L.b : null)}</select>${pts === '11' ? `<select data-c="lvSet" data-k="b"><option value="">segundo…</option>${op(L.b, L.a)}</select>` : ''}</div>
        <p class="peq mut">Sugestão: Força e Carisma primeiro (até 20), depois Constituição. Máximo 20.</p>`;
    } else {
      h += '<p class="peq mut" style="margin-top:8px"><span class="indicado" title="Indicado para paladinos"><i data-ico="star"></i><span class="sr">indicado</span></span> = indicado para paladinos. Talentos em cinza: você ainda não cumpre o pré-requisito ou já tem.</p>' + D.talentos.map(t => { const ok = R.talentoOk(C, t); return `<label class="opcao ${L.tal === t.id ? 'on' : ''} ${ok ? '' : 'off'}"><input type="radio" name="tal" data-c="lvSet" data-k="tal" value="${t.id}" ${L.tal === t.id ? 'checked' : ''} ${ok ? '' : 'disabled'}><b>${t.rec ? '<span class="indicado" title="Indicado para paladinos"><i data-ico="star"></i><span class="sr">indicado</span></span> ' : ''}${esc(t.nome)}</b>${t.pre ? ` <span class="peq mut">(pré-requisito: ${esc(R.preTexto(t))})</span>` : ''}<div class="peq">${esc(t.desc)}</div>${!ok ? `<div class="motivo"><i data-ico="lock"></i> ${C.talentos.includes(t.id) ? 'Você já tem este talento.' : t.asi && t.asi.every(a => C.atr[a] >= 20) ? 'O atributo que ele aumenta já está em 20.' : 'Pré-requisito não cumprido.'}</div>` : ''}</label>`; }).join('');
      const t = D.talentos.find(x => x.id === L.tal);
      if (t && t.asi && t.asi.length > 1) h += `<div class="linha">+1 em: <select data-c="lvSet" data-k="talAttr">${t.asi.map(a => `<option value="${a}" ${(L.talAttr || t.asi.find(x => C.atr[x] < 20)) === a ? 'selected' : ''} ${C.atr[a] >= 20 ? 'disabled' : ''}>${R.nomeAttr(a)} (${C.atr[a]})</option>`).join('')}</select></div>`;
    }
    h += '</div>';
  }
  h += `<div class="card"><button class="btn ${ui.pos ? '' : 'p'}" data-a="lvConfirma">Subir para o nível ${nv}</button></div>`;
  return h;
};
A.lvSet = (v, el) => { ui.lv[el.dataset.k] = v; render(); };
A.lvRolar = () => { ui.lv.hpRoll = 1 + Math.floor(Math.random() * 10); render(); };
A.fechaPos = () => { ui.pos = null; render(); };
A.lvConfirma = () => {
  const L = ui.lv, nv = C.nivel + 1, p = R.previa(C, nv, L.juramento);
  const e = { juramento: p.juramento ? L.juramento : null, estilo: p.estilo ? L.estilo : null };
  if (L.hpModo === 'rolar') { if (!L.hpRoll) return bloq({ msg: 'Role o d10 de PV (ou escolha o valor fixo).' }); e.hp = L.hpRoll; } else e.hp = 6;
  if (p.asi) {
    if ((L.asiTipo || 'atr') === 'atr') { if (!L.a) return bloq({ msg: 'Escolha o atributo a aumentar.' }); if (L.pts === '11' && !L.b) return bloq({ msg: 'Escolha o segundo atributo.' }); e.asi = { tipo: 'atr', a: L.a, b: (L.pts === '11') ? L.b : null }; }
    else { if (!L.tal) return bloq({ msg: 'Escolha um talento.' }); const t = D.talentos.find(x => x.id === L.tal); e.asi = { tipo: 'talento', id: L.tal, attr: t.asi ? (L.talAttr || t.asi.find(x => C.atr[x] < 20)) : null }; }
  }
  const antes = { prep: R.preparadasMax(C), slots: R.espacosMax(C).join() };
  const r = R.subirNivel(C, e);
  if (!r.ok) return bloq(r);
  const passos = [];
  const depois = R.preparadasMax(C);
  if (C.nivel >= 2) passos.push(`Você pode ter <b>${depois}</b> magias preparadas${depois !== antes.prep ? ` (antes: ${antes.prep})` : ''}. Pela regra, você ajusta a lista ao terminar o próximo descanso longo (se o Mestre deixar antes, use "O Mestre liberou a troca" na aba Magias).`);
  if (antes.slots !== R.espacosMax(C).join()) passos.push(`Seus espaços de magia agora: <b>${R.espacosMax(C).map((x, i) => `${x}×${i + 1}°`).join(', ')}</b>.`);
  const novas = p.magiasJur; if (novas.length) passos.push(`Magias de juramento adicionadas: <b>${novas.join(', ')}</b>.`);
  if (p.feats.length) passos.push('Novas habilidades: ' + p.feats.map(f => '<b>' + esc(f.nome) + '</b>').join(', ') + ' (veja a aba Habilidades).');
  ui.pos = { msg: r.msg, passos }; ui.lv = {};
  fim();
};

// ---------- AJUDA ----------
TELAS.ajuda = () => {
  let h = '<div class="card info"><h3>Como usar este guia</h3><p>Use a aba <b>Combate</b> durante a luta: ela mostra o que você pode fazer e faz as rolagens por você. A aba <b>Ficha</b> guarda PV e números. Em <b>Magias</b> você vê seus espaços. Tudo é salvo automaticamente' + (DB.ativo ? ' no seu banco de dados.' : ' neste navegador.') + '</p></div>';
  h += '<h2>Seu primeiro combate, passo a passo</h2><div class="card"><ol>' + D.primeiroCombate.map(x => `<li>${esc(x)}</li>`).join('') + '</ol></div>';
  const contas = [['pv', 'Pontos de vida'], ['ca', 'Classe de Armadura'], ['ini', 'Iniciativa'], ['desloc', 'Deslocamento'], ['prof', 'Proficiência'], ['cd', 'CD das magias'], ['ataques', 'Ataques por ação'], ['aura', 'Aura de Proteção'], ['prep', 'Magias preparadas'], ['espacos', 'Espaços de magia'], ['smite', 'Destruição Divina'], ['poco', 'Cura pelas Mãos'], ['sentido', 'Sentido Divino'], ['canalizar', 'Canalizar Divindade'], ['conc', 'Concentração'], ['morte', 'Testes contra a morte'], ['acao', 'Ação'], ['bonus', 'Ação bônus'], ['reacao', 'Reação'], ['mov', 'Movimento'], ['objeto', 'Interação com objeto'], ['vant', 'Vantagem e desvantagem'], ['crit', 'Crítico'], ['combate', 'Modo combate'], ['exaustao', 'Exaustão'], ['xp', 'Experiência'], ['asi', 'Aumento de atributo']].filter(([k]) => k !== 'aura' || C.nivel >= 6);
  h += '<h2>Explicações com as suas contas</h2><div class="card"><p class="peq mut">Toque para ver o que é e como o número é calculado com os <b>seus</b> valores. Em todo o app, o símbolo <i data-ico="info"></i> faz o mesmo.</p><div class="linha">' + contas.map(([k, n]) => `<button class="btn peq" data-a="x" data-p="${k}">${n} ⓘ</button>`).join('') + '</div></div>';
  h += '<h2>Glossário</h2><div class="card">' + D.glossario.map(([k, v]) => `<div class="item"><div><b>${esc(k)}</b><div class="peq">${esc(v)}</div></div></div>`).join('') + '</div>';
  h += '<h2>Condições</h2><div class="card"><p class="peq mut">Na aba Ficha você marca as condições e o app aplica as regras delas.</p>' + D.condicoes.map(([k, v]) => `<div class="item"><div><b>${k}</b><div class="peq">${esc(v)}</div></div></div>`).join('') + '</div>';
  h += `<h2>Backup</h2><div class="card"><p class="peq mut">${DB.ativo ? 'Seu personagem fica salvo no seu banco de dados (Supabase). O arquivo é uma segunda cópia.' : '⚠ Banco não configurado: o personagem fica só neste navegador. Exporte um arquivo para não perder.'}</p>
    <div class="linha"><button class="btn" data-a="exportar">Exportar personagem</button><label class="btn">Importar<input type="file" id="imp" accept="application/json" hidden data-c="importar"></label><button class="btn mal" data-a="reiniciar">Apagar e criar outro</button>${DB.ativo ? '<button class="btn" data-a="sair">Sair</button>' : ''}</div></div>`;
  if (DB.ativo) h += telaVersoes();
  h += '<p class="peq mut">Regras: Livro do Jogador de D&D 5ª edição (2014). Onde o PDF traduzido tem erros de regra, este guia segue o texto original (ex.: Voto de Inimizade é ação bônus).</p>';
  return h;
};
A.exportar = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(C, null, 1)], { type: 'application/json' }));
  a.download = (C.nome || 'paladino').replace(/\W+/g, '-') + '.json'; a.click();
};
A.importar = (v, el) => {
  const f = el.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { const c = JSON.parse(r.result); if (!c.atr || !c.nivel) throw 0; C = migrar(c); fim(); toast('Personagem importado.'); } catch (e) { toast('<i data-ico="alert"></i> Arquivo inválido.'); } };
  r.readAsText(f);
};
A.reiniciar = async () => {
  if (!confirm('Apagar este personagem e criar um novo? Exporte antes se quiser guardar. As versões antigas continuam no histórico do banco.')) return;
  try { if (DB.ativo) await DB.apagar(); else localStorage.removeItem(KEY); } catch (e) { return toast('⚠️ Não consegui apagar: ' + esc(e.message || e)); }
  C = null; ui.cria = null; ui.aba = 'ficha'; ui.versoes = null; render();
};

// ---------- BANCO: login, erro de conexão e histórico de versões ----------
function telaBanco() {
  if (ui.erroBanco) return `<div class="card aviso"><h3>Não consegui abrir o banco de dados</h3><p>${esc(ui.erroBanco)}</p><p class="peq">Seus dados não foram tocados. Confira a internet e tente de novo.</p><div class="linha"><button class="btn p" data-a="tentar">Tentar de novo</button><button class="btn" data-a="sair">Sair</button></div></div>`;
  return `<div class="card dest"><h2 style="margin-top:0">Entrar no Grimório</h2><p class="peq mut">Use o e-mail e a senha do seu usuário no Supabase.</p>
    <div class="linha"><input type="text" id="lg-email" placeholder="e-mail" autocomplete="username" style="flex:1 1 220px"><input type="password" id="lg-senha" placeholder="senha" autocomplete="current-password" style="flex:1 1 180px"><button class="btn p" data-a="entrar">Entrar</button></div></div>`;
}
A.entrar = async () => {
  const email = document.getElementById('lg-email').value.trim(), senha = document.getElementById('lg-senha').value;
  if (!email || !senha) return toast('Digite o e-mail e a senha.');
  try { await DB.entrar(email, senha); } catch (e) { return toast('⚠️ Não entrou: ' + esc(e.message || e)); }
  iniciar();
};
A.tentar = () => iniciar();
A.sair = async () => { await DB.sair(); C = null; ui.cria = null; ui.versoes = null; ui.erroBanco = ''; ui.login = true; render(); };

function telaVersoes() {
  const v = ui.versoes;
  let h = '<h2>Histórico de versões</h2><div class="card"><p class="peq mut">O banco guarda uma cópia do personagem antes das mudanças (no máximo uma a cada 5 minutos). Se apagar algo sem querer, restaure uma versão antiga.</p>';
  if (!v) return h + '<button class="btn" data-a="verVersoes">Ver versões</button></div>';
  if (!v.length) return h + '<p class="peq">Ainda não há versões antigas.</p></div>';
  return h + v.map(x => `<div class="item"><div><b>${new Date(x.criado_em).toLocaleString('pt-BR')}</b><div class="peq mut">nível ${x.nivel} · PV ${x.dados.pvAtual} · ${x.dados.inv.length} itens no inventário</div></div><button class="btn peq" data-a="restaurar" data-p="${x.id}">Restaurar</button></div>`).join('') + '</div>';
}
A.verVersoes = async () => { try { ui.versoes = await DB.versoes(); } catch (e) { return toast('⚠️ Não consegui ler o histórico: ' + esc(e.message || e)); } render(); };
A.restaurar = async id => {
  if (!confirm('Voltar o personagem para esta versão? O estado atual vira uma versão no histórico.')) return;
  try { C = migrar(await DB.versao(id)); } catch (e) { return toast('⚠️ Não consegui restaurar: ' + esc(e.message || e)); }
  ui.versoes = null; toast('Versão restaurada.'); fim();
};
