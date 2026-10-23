// Telas: Ficha e Combate.
const ABAS = [['ficha', 'Ficha'], ['combate', 'Combate'], ['magias', 'Magias'], ['habil', 'Habilidades'], ['inv', 'Inventário'], ['desc', 'Descanso'], ['nivel', 'Subir de nível'], ['ajuda', 'Ajuda']];

function topo() {
  const el = document.getElementById('topo');
  el.className = 'cabecalho';
  if (!C) { el.innerHTML = `<div class="cabecalho-in"><span class="marca">${emb('d20')}<b>Grimório</b><span>do Paladino</span></span><div class="acoes">${botaoTema()}</div></div>`; return; }
  el.innerHTML = `<div class="cabecalho-in"><span class="marca">${emb('d20')}<b>Grimório</b><span>${esc(C.nome)} · nível ${C.nivel}</span></span>
    <div class="acoes"><span class="recurso" title="Pontos de vida">${emb('coracao')}<span class="v">${C.pvAtual}/${R.maxPV(C)}</span></span>
      <span class="recurso" title="Classe de Armadura">${emb('escudo')}<span class="v">${R.ca(C).valor}</span></span>${botaoTema()}</div></div>
    <div class="estado">${C.emCombate ? `<span><i data-ico="sword"></i> rodada ${C.rodada}</span>` : ''}${C.concentracao ? `<span><i data-ico="eye"></i> ${esc(C.concentracao)}</span>` : ''}${ui.nuvem === 'salvando' ? '<span>☁ salvando…</span>' : ui.nuvem === 'erro' ? '<span>⚠ não salvou</span>' : ''}</div>
    <nav class="abas" role="tablist">${ABAS.map(([k, n]) => `<button class="aba" role="tab" aria-selected="${ui.aba === k}" data-a="aba" data-p="${k}">${n}</button>`).join('')}</nav>`;
}

function dica() {
  const max = R.maxPV(C);
  if (R.morto(C)) return ['aviso', '<i data-ico="skull"></i> Seu personagem morreu. Converse com o Mestre: Revivificar (até 1 minuto) ou Reviver os Mortos (até 10 dias) podem trazê-lo de volta.'];
  if (C.pvAtual === 0) return ['aviso', `Você está a 0 PV: inconsciente. No início de cada turno seu, faça um teste contra a morte. ${ix('morte')}`];
  if (C.xp >= (D.xp[C.nivel] || Infinity) && C.nivel < 20) return ['dest', '<i data-ico="trophy"></i> Você tem XP para subir de nível! Abra a aba <b>Subir de nível</b>.'];
  if (C.pvAtual < max / 2) return ['aviso', 'PV abaixo da metade. Use <b>Cura pelas Mãos</b> em si mesmo (ação) ou beba uma poção.'];
  if (C.nivel < 2) return ['info', 'No nível 1 você ainda não tem magias nem Destruição Divina. Ataque com sua arma e use Cura pelas Mãos para levantar aliados.'];
  const d = [
    'Guarde a <b>Destruição Divina</b> para acertos críticos e inimigos que precisam cair agora.',
    'Aliados a até 3 m de você recebem o bônus da Aura de Proteção (nível 6+). Fique perto deles.',
    'Cura pelas Mãos: gastar só 1 ponto levanta um aliado caído (0 → 1 PV).',
    'Conjure <b>Ajuda</b> de manhã e <b>Bênção</b> no começo das lutas grandes.',
    'Canalizar Divindade volta no descanso curto: use em toda luta importante.',
  ];
  return ['info', d[C.nivel % d.length]];
}
const stat = (k, v, rot, s = '') => `<button class="stat" data-a="x" data-p="${k}"><div class="v">${v}</div><div class="k">${rot} <i data-ico="info"></i></div>${s ? `<div class="s">${s}</div>` : ''}</button>`;

TELAS.ficha = () => {
  const max = R.maxPV(C), pct = Math.max(0, Math.min(100, Math.round(C.pvAtual / max * 100)));
  const [dc, dt] = dica();
  const ca = R.ca(C), aura = R.aura(C);
  let h = `<div class="card ${dc}">${dt}</div>`;
  h += `<div class="card"><div class="linha" style="justify-content:space-between"><div><span class="pv">${C.pvAtual}</span><span class="mut"> / ${max} PV</span> ${ix('pv')} ${C.pvTemp ? chip('+' + C.pvTemp + ' temporários', 'ok') + ix('temp') : ''}</div>
    <div class="peq mut">Dados de Vida: ${C.nivel - C.dvGastos}/${C.nivel} d10 ${ix('dv')}</div></div>
    <div class="barra ${pct < 35 ? 'baixo' : ''}"><i style="width:${pct}%"></i></div>
    <div class="linha"><input type="number" id="pv-n" min="0" placeholder="valor" inputmode="numeric">
      <button class="btn mal" data-a="dano">Recebi dano</button><button class="btn" data-a="cura" ${R.morto(C) ? 'disabled' : ''}>Fui curado</button><button class="btn peq" data-a="temp">PV temp.</button></div></div>`;
  if (C.concentracao) h += `<div class="card magia"><div class="linha" style="justify-content:space-between"><span><i data-ico="eye"></i> Concentrado em <b>${esc(C.concentracao)}</b> ${ix('conc')}${C.concFim ? ` <span class="peq mut">(até a rodada ${C.concFim})</span>` : ''}</span>
      <span class="linha">${ui.cdConc ? `<button class="btn p peq" data-a="trConc">Rolar teste de Con (CD ${ui.cdConc})</button>` : ''}<button class="btn peq" data-a="pararConc">Parar</button></span></div></div>`;
  if (C.pvAtual === 0 && !R.morto(C)) h += cardMorte();
  h += `<div class="grade">
    ${stat('ca', ca.valor, 'Classe de Armadura', esc(ca.nome))}
    ${stat('ini', sn(R.iniciativa(C)), 'Iniciativa')}
    ${stat('desloc', R.desloc(C) + ' m', 'Deslocamento')}
    ${stat('prof', sn(R.prof(C.nivel)), 'Proficiência')}
    ${C.nivel >= 2 ? stat('cd', R.cd(C), 'CD das magias') : ''}
    ${stat('ataques', R.ataques(C), 'Ataques por ação')}
    ${aura ? stat('aura', sn(aura.bonus), `Aura (${aura.alcance} m)`, 'em todos os TR') : ''}</div>`;
  if (ca.avisos.length) h += `<div class="card info peq">${ca.avisos.map(esc).join('<br>')}</div>`;
  h += '<h2>Atributos</h2><div class="grade">' + D.attrs.map(([k, n]) => stat('attr:' + k, sn(R.m(C, k)), n, 'valor ' + C.atr[k])).join('') + '</div>';
  h += '<div class="peq mut">O número grande é o <b>modificador</b>: é ele que você soma nas rolagens. Toque em qualquer quadro para ver a conta.</div>';
  h += '<h2>Testes de resistência</h2><div class="grade">' + D.attrs.map(([k, n]) => {
    const sp = R.salvaPartes(C, k);
    return stat('salva:' + k, sn(sp.total), n, (R.salvaProf(C, k) ? '● treinado' : '') + (sp.notas.length ? ' <i data-ico="alert"></i>' : ''));
  }).join('') + '</div>';
  h += '<h2>Perícias</h2><div class="card"><table>' + D.pericias.map(([id, n, a]) => `<tr data-a="x" data-p="per:${id}" class="clic"><td>${C.pericias.includes(id) ? '●' : '○'}</td><td>${n} <span class="mut peq">(${R.nomeAttr(a).slice(0, 3)})</span></td><td><b>${sn(R.periciaBonus(C, id))}</b> <span class="mut"><i data-ico="info"></i></span></td></tr>`).join('') +
    `</table><div class="peq mut">● = treinado (soma a proficiência). Percepção passiva: ${R.passiva(C, 'percepcao')} ${ix('passiva')}</div></div>`;
  h += '<h2>Condições</h2><div class="card"><div>' + D.condicoes.map(([n]) => `<button class="btn peq ${C.condicoes.includes(n) ? 'on' : ''}" aria-pressed="${C.condicoes.includes(n)}" data-a="cond" data-p="${n}">${n}</button>`).join(' ') + '</div>' +
    (C.condicoes.length ? '<div style="margin-top:8px">' + C.condicoes.map(n => `<div><b>${n}:</b> ${esc(D.condicoes.find(x => x[0] === n)[1])}</div>`).join('') + '</div>' : '<div class="peq mut" style="margin-top:6px">Marque uma condição quando o Mestre disser que você está sob esse efeito. O app aplica as regras dela (desvantagens, deslocamento 0, não poder agir).</div>') +
    `<div class="linha" style="margin-top:8px">Exaustão ${ix('exaustao')}: <button class="btn peq" data-a="exaustao" data-p="-1" ${C.exaustao ? '' : 'disabled'}>−</button><b>${C.exaustao}</b><button class="btn peq" data-a="exaustao" data-p="1" ${C.exaustao >= 6 ? 'disabled' : ''}>+</button></div></div>`;
  const prox = D.xp[C.nivel];
  h += `<h2>Experiência ${ix('xp')}</h2><div class="card linha">XP: <input type="number" value="${C.xp}" data-c="xp" min="0"><span class="mut">${prox ? `Próximo nível: ${prox} XP` : 'Nível máximo'}</span></div>`;
  h += `<h2>Personagem</h2><div class="card"><div class="linha">Nome: <input type="text" value="${esc(C.nome)}" data-c="nome"></div><p class="peq mut">${esc(R.raca(C).nome)} · ${esc(R.ant(C).nome)} · ${C.juramento ? esc(D.juramentos[C.juramento].nome) : 'sem juramento ainda (nível 3)'} · estilo: ${C.estilo ? esc(D.estilos[C.estilo].nome) + ' ' + ix('estilo:' + C.estilo) : '—'}</p></div>`;
  return h;
};

function cardMorte() {
  const pode = C.morte.s >= 3 ? { ok: false, msg: 'Você está estável: não precisa mais rolar.' } : C.emCombate && C.turno.morte ? { ok: false, msg: 'Você já fez o teste deste turno (é um por turno).' } : { ok: true };
  return `<div class="card aviso"><h3>Testes contra a morte ${ix('morte')}</h3><div class="linha">Sucessos <span class="pips">${[0, 1, 2].map(i => `<span class="pip ${C.morte.s > i ? 'ok' : 'vazio'}"></span>`).join('')}</span>
    Falhas <span class="pips">${[0, 1, 2].map(i => `<span class="pip ${C.morte.f > i ? 'mal' : 'vazio'}"></span>`).join('')}</span></div>
    <div style="margin-top:8px">${btnRegra('Rolar teste contra a morte', 'morte', '', pode, 'p')}</div></div>`;
}

// ---------- COMBATE ----------
const atqLabel = c => {
  if (!c.emCombate) return 'Atacar';
  const t = c.turno, n = R.ataques(c);
  if (t.ataquesRest > 0) return `Atacar (ataque ${n - t.ataquesRest + 1} de ${n})`;
  return n > 1 && !t.atacou ? `Atacar (ataque 1 de ${n})` : 'Atacar';
};
function bonusValido(tipo, it) {
  const W = it ? R.arma(it.ref) : null;
  if (tipo === 'haste') return W && ['Glaive', 'Alabarda', 'Bordão'].includes(W.n) ? { ok: true } : { ok: false, msg: 'Só com glaive, alabarda ou bordão.' };
  if (tipo === 'duas') return W && W.c && (W.leve || R.tem(C, 'ambidestro')) && !C.turno.armasUsadas.includes(it.ref) ? { ok: true } : { ok: false, msg: 'Precisa ser a outra arma leve, na outra mão.' };
  if (tipo === 'mag') return !W || W.c ? { ok: true } : { ok: false, msg: 'Precisa ser um ataque corpo a corpo.' };
  return { ok: false, msg: 'Sem ataque bônus.' };
}
function cardAtaque(id) {
  const it = ITEM(id), W = it ? R.arma(it.ref) : null, nome = it ? it.nome : 'Ataque desarmado';
  const ap = R.ataquePartes(C, it, { mag: ui.mag }), dp = R.danoPartes(C, it, { mag: ui.mag, marcado: ui.alvo.marcado });
  const fixo = dp.fixos.reduce((s, f) => s + f[1], 0);
  const dano = dp.dados.map(d => d.dado + (d.tipo !== dp.tipo ? ' ' + d.tipo : '')).join(' + ') + (dp.fixos.length ? (dp.dados.length ? ' ' : '') + (fixo >= 0 && dp.dados.length ? '+ ' + fixo : String(fixo)) : '');
  const md = R.modoAtaque(C, it, ui.manual || 0, { voto: C.voto && ui.alvo.voto });
  const modoTxt = md.modo > 0 ? chip('com vantagem', 'ok') : md.modo < 0 ? chip('com desvantagem', 'mal') : '';
  const vers = W && W.vers ? `<button class="btn peq" data-a="duasMaos" data-p="${id}"><i data-ico="loop"></i> ${it.duasMaos ? 'usando 2 mãos' : 'usando 1 mão'} (trocar)</button>` : '';
  const corpo = !W || W.c;
  const bon = C.emCombate && C.turno.atqBonus && !C.turno.atqBonus.feito ? bonusValido(C.turno.atqBonus.tipo, it) : null;
  const origens = ['acao'].concat(bon ? ['bonus'] : []).concat(C.emCombate && corpo ? ['reacao'] : []);
  const rot = { acao: atqLabel(C), bonus: 'Ataque bônus', reacao: 'Ataque com reação' };
  const chk = o => (o === 'bonus' && !bon.ok ? bon : R.podeAtacar(C, o));
  // um destaque por tela: só a arma principal fica em destaque, e só quando não há um ataque esperando resultado ou dano
  const principal = (C.inv.find(i => i.tipo === 'arma' && i.eq) || { id: 'des' }).id;
  const b = origens.map(o => btnRegra(rot[o], 'atq', `${id}:${o}`, chk(o), o !== 'acao' ? 'peq' : id === principal && !passoPendente() ? 'p' : '')).join('');
  const mesa = origens.map(o => `<span class="mut">${{ acao: 'Ação', reacao: 'Reação', bonus: 'Bônus' }[o]}:</span> ${btnRegra('Acertei', 'atqMesa', `${id}:${o}:hit`, chk(o), 'peq')}${btnRegra('Crítico (20)', 'atqMesa', `${id}:${o}:crit`, chk(o), 'peq')}${btnRegra('Errei', 'atqMesa', `${id}:${o}:miss`, chk(o), 'peq')}`).join('<br>');
  return `<div class="item col"><div><b>${esc(nome)}</b> <button class="chip" data-a="x" data-p="atq:${id}">Ataque ${sn(ap.total)} <i data-ico="info"></i></button> <button class="chip" data-a="x" data-p="dano:${id}">Dano ${esc(dano)} ${esc(dp.tipo)} <i data-ico="info"></i></button> ${modoTxt}
    ${md.vant.length || md.desv.length ? `<div class="peq mut">${md.vant.length ? 'Vantagem: ' + esc(md.vant.join(', ')) + '. ' : ''}${md.desv.length ? 'Desvantagem: ' + esc(md.desv.join(', ')) + '.' : ''}${md.vant.length && md.desv.length ? ' Elas se anulam: rolagem normal.' : ''} ${ix('vant')}</div>` : ''}
    ${ap.notas.concat(dp.notas).length ? `<div class="peq mut">${ap.notas.concat(dp.notas).map(esc).join(' · ')}</div>` : ''}${vers}</div>
    <div class="linha">${b}</div>
    <details class="peq"><summary>Rolei o d20 na mesa</summary><div style="margin-top:6px">${mesa}</div></details></div>`;
}

const passoPendente = () => { const u = C.turno.ultimo; return !!u && (u.acertou === null || (u.acertou && R.podeDano(C).ok)); };
function cardUltimo() {
  const u = C.turno.ultimo;
  if (!u) return '';
  const it = ITEM(u.id), nome = it ? it.nome : 'Ataque desarmado';
  let h = `<div class="card info"><h3>Último ataque: ${esc(nome)} ${u.crit ? chip('Crítico', 'ok') : ''}${u.acertou === false ? chip('errou', 'mal') : u.acertou ? chip('acertou', 'ok') : ''}</h3>`;
  if (u.acertou === null) h += `<p>O total alcançou a CA do alvo? (O Mestre confirma.) ${ix('ca')}</p><div class="linha"><button class="btn p" data-a="resultado" data-p="hit">Acertou</button><button class="btn" data-a="resultado" data-p="miss">Errou</button></div>`;
  if (u.acertou) {
    h += `<div class="linha">${btnRegra(u.crit ? 'Rolar dano (crítico: dados em dobro)' : 'Rolar dano', 'dmg', '', R.podeDano(C), 'p')} ${ix('dano:' + u.id)} ${u.crit ? ix('crit') : ''}</div>`;
    if (C.nivel >= 2) {
      const max = R.espacosMax(C), livres = max.map((m, i) => m - C.espacosUsados[i]);
      if (!ui.smiteSlot || !livres[ui.smiteSlot - 1]) ui.smiteSlot = livres.findIndex(x => x > 0) + 1;
      const ps = R.podeSmite(C), n = ui.smiteSlot ? R.smiteDados(ui.smiteSlot, ui.mau) * (u.crit ? 2 : 1) : 0;
      h += `<div class="sec"><i data-ico="flame"></i> Destruição Divina ${ix('smite')}</div>`;
      if (ps.ok) h += `<div class="linha">Espaço: ${max.map((m, i) => `<button class="btn peq ${ui.smiteSlot === i + 1 ? 'c-petroleo' : ''}" aria-pressed="${ui.smiteSlot === i + 1}" data-a="selSlot" data-p="${i + 1}" ${livres[i] ? '' : 'disabled'}>${i + 1}° (${livres[i]} livre${livres[i] === 1 ? '' : 's'})</button>`).join('')}</div>
        <div class="linha" style="margin-top:6px"><button class="btn ${R.podeDano(C).ok ? '' : 'p'}" data-a="smite">Usar Destruição Divina (${n}d8 radiante)</button></div>`;
      else h += `<div class="motivo"><i data-ico="lock"></i> ${esc(ps.msg)}</div>`;
    }
    if (R.tem(C, 'mag') && C.emCombate && !C.turno.derrubou) h += '<div style="margin-top:6px"><button class="btn peq" data-a="derrubou">Derrubei o alvo a 0 PV</button> <span class="peq mut">(libera o ataque bônus do Mestre de Armas Grandes)</span></div>';
  }
  return h + '</div>';
}

function opItem(o) {
  return `<div class="item ${o.off ? 'off' : ''}"><div><b>${esc(o.n)}</b> ${o.x ? ix(o.x) : ''}<div class="peq ${o.fraco ? 'mut' : ''}">${o.d || ''}</div>${o.extra || ''}</div><div class="linha" style="justify-content:flex-end">${o.b || ''}</div></div>`;
}
const chkUso = (k, tipo) => (usoRestante(k) <= 0 ? { ok: false, msg: 'Sem usos (veja na aba Habilidades quando voltam).' } : R.verificar(C, tipo));
const chkCura = n => (usoRestante('cura') < n ? { ok: false, msg: `Seu poço tem ${usoRestante('cura')} ponto(s).` } : R.verificar(C, 'acao'));

function opcoesAgora() {
  const o = { acao: [], bonus: [], reacao: [], livre: [] };
  const prep = [...R.magiasJuramento(C), ...C.preparadas].map(R.magia).filter(Boolean);
  o.acao.push({ n: 'Atacar', d: `${R.ataques(C)} ataque(s) por ação. Use os botões dos cartões de arma acima.`, x: 'ataques' });
  const magAcao = prep.filter(m => m.t === 'ação');
  if (magAcao.length) o.acao.push({ n: 'Conjurar uma magia', d: 'Gasta a ação e um espaço de magia.', x: 'espacos', extra: `<details><summary>${magAcao.length} magia(s) preparada(s)</summary>${magAcao.map(m => magiaLinha(m)).join('')}</details>` });
  o.acao.push({ n: 'Cura pelas Mãos', x: 'poco', d: `Poço: <b>${usoRestante('cura')}</b>/${R.poco(C)} pontos. Toque uma criatura (não funciona em mortos-vivos e constructos).`,
    extra: `<div class="linha" style="margin-top:6px"><input type="number" id="cura-pts" min="1" max="${usoRestante('cura')}" placeholder="pontos">${btnRegra('Curar outra criatura', 'curaMaos', 'outro', chkCura(1), 'peq')}${btnRegra('Curar a mim', 'curaMaos', 'eu', chkCura(1), 'peq')}${btnRegra('Remover doença/veneno (5)', 'curaMaos', 'limpar', chkCura(5), 'peq')}</div>` });
  o.acao.push({ n: 'Sentido Divino', x: 'sentido', d: `Detecta celestiais, corruptores e mortos-vivos a 18 m. Usos: ${usoRestante('sentido')}.`, b: btnRegra('Usar', 'usar', 'sentido:acao', chkUso('sentido', 'acao'), 'peq') });
  if (C.nivel >= 3) R.caracteristicas(C).filter(f => /^Canalizar:/.test(f.nome)).forEach(f => {
    const tipo = f.tipo === 'bonus' ? 'bonus' : 'acao';
    (tipo === 'bonus' ? o.bonus : o.acao).push({ n: f.nome, x: f.id === 'arma-sag' ? 'armaSag' : f.id === 'voto' ? 'voto' : 'canalizar', d: esc(f.desc) + ` <b>Usos de Canalizar: ${usoRestante('canalizar')}.</b>`, b: btnRegra('Usar', 'usar', `canalizar:${tipo}:${f.id}`, chkUso('canalizar', tipo), 'peq') });
  });
  if (C.nivel >= 14) o.acao.push({ n: 'Toque Purificador', x: 'toque', d: `Encerra uma magia sobre um alvo tocado. Usos: ${usoRestante('toque')}.`, b: btnRegra('Usar', 'usar', 'toque:acao', chkUso('toque', 'acao'), 'peq') });
  if (C.nivel >= 20 && C.juramento) { const f = D.juramentos[C.juramento].feats.find(x => x.nv === 20); o.acao.push({ n: f.nome, d: esc(f.desc), b: btnRegra('Usar', 'usar', 'capstone:acao', chkUso('capstone', 'acao'), 'peq') }); }
  const gen = [['disparada', 'Disparada', 'Ganha mais um deslocamento inteiro neste turno.'], ['desengajar', 'Desengajar', 'Seu movimento não provoca ataques de oportunidade neste turno.'], ['esquivar', 'Esquivar', 'Até seu próximo turno: ataques contra você com desvantagem (se você vir o atacante) e vantagem em TR de Destreza.'],
    ['ajudar', 'Ajudar', 'Um aliado ganha vantagem no próximo teste, ou no próximo ataque contra um alvo a até 1,5 m de você.'], ['esconder', 'Esconder', 'Teste de Furtividade (desvantagem com a maioria das armaduras pesadas).'],
    ['procurar', 'Procurar', 'Teste de Percepção ou Investigação.'], ['objeto', 'Usar um objeto', 'Beber poção, segundo objeto do turno, alavanca…'], ['preparar', 'Preparar', 'Escolha um gatilho; quando acontecer, você age com a reação.']];
  gen.forEach(([id, n, d]) => o.acao.push({ n, d, fraco: true, b: btnRegra('Fazer', 'generica', id, R.verificar(C, 'acao'), 'peq') }));
  o.acao.push({ n: 'Agarrar / Empurrar', d: 'Substitui UM dos ataques da ação Atacar. Teste de Atletismo contra Atletismo ou Acrobacia do alvo (até 1 tamanho maior que você).', fraco: true, b: btnRegra('Agarrar', 'manobra', 'agarrar', R.podeAtacar(C, 'acao'), 'peq') + btnRegra('Empurrar', 'manobra', 'empurrar', R.podeAtacar(C, 'acao'), 'peq') });
  const magBonus = prep.filter(m => m.t === 'ação bônus');
  if (magBonus.length) o.bonus.push({ n: 'Conjurar uma magia (ação bônus)', x: 'bonus', d: 'Regra: no turno em que fizer isso, você não conjura outra magia.', extra: `<details><summary>${magBonus.length} magia(s)</summary>${magBonus.map(m => magiaLinha(m)).join('')}</details>` });
  R.opcoesAtaqueBonus(C).forEach(x => {
    const ja = C.turno.atqBonus && C.turno.atqBonus.tipo === x.tipo;
    o.bonus.push({ n: x.nome, d: ja ? 'Liberado: use o botão "Ataque bônus" no cartão da arma.' : esc(x.req), b: ja ? '' : btnRegra('Liberar', 'atqBonus', x.tipo, x.ok ? R.verificar(C, 'bonus') : { ok: false, msg: x.req }, 'peq') });
  });
  const talB = { 'mestre-escudo': () => (C.turno.atacou ? R.verificar(C, 'bonus') : { ok: false, msg: 'Só depois de usar a ação Atacar neste turno.' }), investida: () => (C.turno.disparada ? R.verificar(C, 'bonus') : { ok: false, msg: 'Só depois de usar a ação Disparada.' }), 'esp-briga': () => R.verificar(C, 'bonus'), 'esp-besta': () => R.verificar(C, 'bonus') };
  C.talentos.filter(id => talB[id]).forEach(id => { const t = D.talentos.find(x => x.id === id); o.bonus.push({ n: t.nome, d: esc(t.desc), b: btnRegra('Usar', 'talentoUso', id + ':bonus', talB[id](), 'peq') }); });
  o.reacao.push({ n: 'Ataque de oportunidade', x: 'reacao', d: 'Um inimigo que você vê sai do seu alcance: faça um ataque corpo a corpo. Use "Ataque com reação" no cartão da arma. Aceita Destruição Divina.' });
  if (C.estilo === 'protecao') o.reacao.push({ n: 'Proteção (estilo)', d: 'Um inimigo ataca um aliado a até 1,5 m de você: o ataque tem desvantagem.', b: btnRegra('Usar', 'reacaoUso', 'protecao', R.equipados(C, 'escudo').length ? R.verificar(C, 'reacao') : { ok: false, msg: 'Precisa estar com escudo.' }, 'peq') });
  if (C.juramento) D.juramentos[C.juramento].feats.filter(f => f.nv <= C.nivel && f.tipo === 'reacao' && f.id !== 'sentinela').forEach(f => o.reacao.push({ n: f.nome, d: esc(f.desc) }));
  ['sentinela', 'conj-guerra', 'matador', 'haste'].filter(id => R.tem(C, id)).forEach(id => { const t = D.talentos.find(x => x.id === id); o.reacao.push({ n: t.nome, d: esc(t.desc) + ' Use "Ataque com reação" no cartão da arma.' }); });
  ['mestre-escudo', 'duelista-def'].filter(id => R.tem(C, id)).forEach(id => { const t = D.talentos.find(x => x.id === id); o.reacao.push({ n: t.nome, d: esc(t.desc), b: btnRegra('Usar', 'talentoUso', id + ':reacao', R.verificar(C, 'reacao'), 'peq') }); });
  o.livre.push({ n: 'Destruição Divina', x: 'smite', d: C.nivel < 2 ? 'Chega no nível 2.' : 'Depois de acertar um ataque corpo a corpo com arma, aparece no cartão "Último ataque".', off: C.nivel < 2 });
  o.livre.push({ n: 'Interagir com 1 objeto', x: 'objeto', d: 'Sacar ou guardar uma arma, abrir uma porta… (uma vez por turno, de graça).', b: C.emCombate ? btnRegra('Usar', 'objetoGratis', '', C.turno.objeto ? { ok: false, msg: 'Já usada neste turno. Outra interação custa a ação Usar um Objeto.' } : { ok: true }, 'peq') : '' });
  if (C.juramento === 'ancioes' && C.nivel >= 15) o.livre.push({ n: 'Sentinela Imortal', d: 'Quando cair a 0 PV sem morrer, fique com 1 PV. 1×/descanso longo.', b: btnRegra('Usar', 'sentinela', '', usoRestante('sentinela') <= 0 ? { ok: false, msg: 'Já usado (volta no descanso longo).' } : C.pvAtual !== 0 ? { ok: false, msg: 'Só quando você cai a 0 PV.' } : { ok: true }, 'peq') });
  return o;
}

TELAS.combate = () => {
  let h = '';
  if (!C.emCombate) {
    h += `<div class="card info"><h3>Fora de combate ${ix('combate')}</h3><p class="peq">Quando a luta começar, toque em <b>Iniciar combate</b>. O app rola sua iniciativa e passa a controlar as regras do turno (1 ação, 1 ação bônus, movimento, 1 reação, quantos ataques você tem).</p>
      <button class="btn p" data-a="iniciarCombate"><i data-ico="sword"></i> Iniciar combate</button></div>`;
  } else {
    const t = C.turno, max = R.movMax(C), mult = 1 + (C.condicoes.includes('Caído') ? 1 : 0) + (ui.dificil ? 1 : 0);
    const st = (k, n) => `<button class="tog ${t[k] ? 'usado' : 'livre'}" data-a="tt" data-p="${k}" title="toque para corrigir">${n}${t[k] ? ' <i data-ico="check"></i>' : ''}</button>`;
    h += `<div class="card"><div class="linha" style="justify-content:space-between"><h3 style="margin:0"><i data-ico="sword"></i> Rodada ${C.rodada} — seu turno</h3><span class="linha"><button class="btn ${t.acao && !passoPendente() ? 'p' : ''}" data-a="novoTurno">Próximo turno</button><button class="btn peq" data-a="encerrarCombate">Encerrar combate</button></span></div>
      <div class="linha" style="margin-top:8px">${[['acao', 'Ação'], ['bonus', 'Ação bônus'], ['reacao', 'Reação']].map(([k, n]) => `<span class="tog-g">${st(k, n)}${ix(k)}</span>`).join('')}</div>
      <div class="peq mut">Verde = disponível; afundado e riscado = já usado. O app marca sozinho ao usar; toque para corrigir se algo aconteceu fora do app.</div>
      <div class="sec">Movimento ${ix('mov')}</div><div class="barra c-oliva"><i style="width:${max ? Math.min(100, t.mov / max * 100) : 100}%"></i></div>
      <div class="linha"><span><b>${t.mov}</b> de ${max} m usados${t.disparada ? ' (com Disparada)' : ''}</span>
        ${[1.5, 3, 4.5].map(m => btnRegra('+' + m + ' m', 'mover', m, max - t.mov >= m * mult ? { ok: true } : { ok: false, msg: max ? `Andar ${m} m custaria ${m * mult} m.` : 'Deslocamento 0.' }, 'peq')).join('')}
        <button class="btn peq" data-a="moverDesfaz" ${t.mov ? '' : 'disabled'}>Desfazer</button>
        <label class="peq"><input type="checkbox" data-c="dificil" ${ui.dificil ? 'checked' : ''}> terreno difícil (custa o dobro)</label>
        ${C.condicoes.includes('Caído') ? btnRegra(`Levantar (${R.desloc(C) / 2} m)`, 'levantar', '', R.desloc(C) && max - t.mov >= R.desloc(C) / 2 ? { ok: true } : { ok: false, msg: 'Levantar custa metade do deslocamento.' }, 'peq') : ''}</div>
      ${R.deslocPartes(C).notas.length || C.condicoes.includes('Caído') ? `<div class="motivo"><i data-ico="lock"></i> ${esc(R.deslocPartes(C).notas.join(' '))}${C.condicoes.includes('Caído') ? ' Caído: você só rasteja (cada metro custa o dobro) até se levantar.' : ''}</div>` : ''}</div>`;
  }
  if (R.incapacitado(C)) h += `<div class="card aviso"><b><i data-ico="lock"></i> ${esc(R.motivoIncap(C))}</b> Ações, ações bônus e reações estão bloqueadas.</div>`;
  if (C.pvAtual === 0 && !R.morto(C)) h += cardMorte();
  if (C.armaSag) h += `<div class="card magia"><i data-ico="spark"></i> <b>Arma Sagrada ativa</b>${C.armaSagFim ? ` até a rodada ${C.armaSagFim}` : ''}: + Carisma nos ataques ${ix('armaSag')} <button class="btn peq" data-a="armaSagFim">Encerrar</button></div>`;
  if (C.voto) h += `<div class="card magia"><i data-ico="target"></i> <b>Voto de Inimizade ativo</b> ${ix('voto')} <button class="btn peq" data-a="votoFim">Encerrar</button></div>`;
  if (C.smitePend) h += `<div class="card magia"><i data-ico="flame"></i> <b>${esc(C.smitePend.n)}</b> pronta: ativa no próximo acerto ${R.magia(C.smitePend.n).smite.alvo === 'corpo' ? 'corpo a corpo' : 'com arma'}. ${ix('magia:' + M.indexOf(R.magia(C.smitePend.n)))}</div>`;
  const conc = C.concentracao && R.magia(C.concentracao);
  const temMag = R.tem(C, 'mag') && R.equipados(C, 'arma').some(i => { const W = R.arma(i.ref); return W && W.pes && W.c; });
  h += `<h2>Atacar</h2><div class="card"><div class="linha peq">
    ${C.nivel >= 2 ? `<label><input type="checkbox" data-c="mau" ${ui.mau ? 'checked' : ''}> Alvo é corruptor ou morto-vivo</label>` : ''}
    ${conc && conc.porAcerto && conc.porAcerto.soAlvo ? `<label><input type="checkbox" data-c="alvoMarcado" ${ui.alvo.marcado ? 'checked' : ''}> Alvo marcado (Marca do Caçador)</label>` : ''}
    ${C.voto ? `<label><input type="checkbox" data-c="alvoVoto" ${ui.alvo.voto ? 'checked' : ''}> Alvo do Voto de Inimizade</label>` : ''}
    ${temMag ? `<label><input type="checkbox" data-c="mag" ${ui.mag ? 'checked' : ''}> Usar −5 no ataque / +10 no dano (arma pesada)</label>` : ''}
    <label>O Mestre deu: <select data-c="manual"><option value="0" ${!ui.manual ? 'selected' : ''}>nada especial</option><option value="1" ${ui.manual === 1 ? 'selected' : ''}>vantagem</option><option value="-1" ${ui.manual === -1 ? 'selected' : ''}>desvantagem</option></select></label> ${ix('vant')}</div>`;
  const armas = R.equipados(C, 'arma');
  h += (armas.length ? armas.map(i => cardAtaque(i.id)).join('') : '<p class="mut">Nenhuma arma em mãos. Equipe uma na aba Inventário.</p>') + cardAtaque('des') + '</div>';
  h += cardUltimo();
  const o = opcoesAgora(), t = C.turno, usado = k => (C.emCombate && t[k] ? ' — <span class="mal">já usada</span>' : '');
  h += '<h2>O que posso fazer agora</h2>';
  h += `<div class="card"><div class="sec" style="margin-top:0">Ação${usado('acao')} ${ix('acao')}</div>${o.acao.map(opItem).join('')}</div>`;
  h += `<div class="card"><div class="sec" style="margin-top:0">Ação bônus${usado('bonus')} ${ix('bonus')}</div>${o.bonus.length ? o.bonus.map(opItem).join('') : '<p class="mut peq">Você ainda não tem nenhuma. Ações bônus do paladino vêm de magias (a partir do nível 2), do Voto de Inimizade e de talentos.</p>'}</div>`;
  h += `<div class="card"><div class="sec" style="margin-top:0">Reação${usado('reacao')} ${ix('reacao')}</div>${o.reacao.map(opItem).join('')}</div>`;
  h += `<div class="card"><div class="sec" style="margin-top:0">Grátis</div>${o.livre.map(opItem).join('')}</div>`;
  h += `<h2>Rolar dados</h2><div class="card linha"><input type="text" id="rol-ex" placeholder="ex.: 2d6+3" value="1d20"><button class="btn p" data-a="rolar">Rolar</button><span class="peq mut">Aceita 1d20+5, 2d8+3, 4d6...</span></div>`;
  return h;
};

// ---------- ações do combate ----------
A.iniciarCombate = () => {
  R.iniciarCombate(C);
  const ip = R.iniPartes(C), d = R.d20(ip.total);
  ui.smiteSlot = 0;
  toast(`<i data-ico="sword"></i> Combate iniciado! Iniciativa: d20 [${d.nat}] ${sn(ip.total)} = <b class="dado">${d.total}</b>. Diga ao Mestre. ${ix('ini')}`);
  fim();
};
A.encerrarCombate = () => { R.encerrarCombate(C); toast('Combate encerrado. Concentração e efeitos ativos continuam até acabarem.'); fim(); };
A.novoTurno = () => { const msgs = R.novoTurno(C); ui.cdConc = 0; toast(`<i data-ico="loop"></i> Rodada ${C.rodada}: sua ação, ação bônus, movimento e reação estão disponíveis de novo.${msgs.length ? '<br>' + msgs.map(esc).join('<br>') : ''}`); fim(); };
A.tt = k => { if (C.emCombate) { C.turno[k] = !C.turno[k]; fim(); } };
A.mover = m => { const r = R.mover(C, +m, ui.dificil); if (!r.ok) return bloq(r); fim(); };
A.moverDesfaz = () => { C.turno.mov = Math.max(0, C.turno.mov - 1.5); fim(); };
A.dificil = (v, el) => { ui.dificil = el.checked; render(); };
A.levantar = () => { const r = R.levantar(C); if (!r.ok) return bloq(r); toast(`Você se levantou${r.custo ? ` (gastou ${r.custo} m)` : ''}.`); fim(); };
A.selSlot = p => { ui.smiteSlot = +p; render(); };
A.mau = (v, el) => { ui.mau = el.checked; render(); };
A.mag = (v, el) => { ui.mag = el.checked; render(); };
A.manual = v => { ui.manual = +v; render(); };
A.alvoMarcado = (v, el) => { ui.alvo.marcado = el.checked; render(); };
A.alvoVoto = (v, el) => { ui.alvo.voto = el.checked; render(); };
A.duasMaos = id => { const r = R.trocarMaos(C, +id); if (!r.ok) return bloq(r); fim(); };
A.armaSagFim = () => { C.armaSag = false; C.armaSagFim = null; fim(); };
A.votoFim = () => { C.voto = false; ui.alvo.voto = false; fim(); };
A.derrubou = () => { C.turno.derrubou = true; fim(); };
A.objetoGratis = () => { C.turno.objeto = true; fim(); };

// verifica a regra do ataque bônus e consome o ataque (ação, bônus ou reação)
function comecarAtaque(id, origem) {
  const it = ITEM(id);
  if (origem === 'bonus') { const v = bonusValido(C.turno.atqBonus ? C.turno.atqBonus.tipo : null, it); if (!v.ok) return bloq(v) || null; }
  const r = R.iniciarAtaque(C, origem, it);
  if (!r.ok) return bloq(r) || null;
  return { it, bonusTipo: origem === 'bonus' ? C.turno.atqBonus.tipo : null };
}
A.atq = p => {
  const [id, origem] = p.split(':');
  const s = comecarAtaque(id, origem);
  if (!s) return;
  const ap = R.ataquePartes(C, s.it, { mag: ui.mag }), md = R.modoAtaque(C, s.it, ui.manual || 0, { voto: C.voto && ui.alvo.voto });
  const d = R.d20(ap.total, md.modo);
  R.registrarAtaque(C, s.it, origem, d, { bonusTipo: s.bonusTipo, mag: ui.mag, marcado: ui.alvo.marcado });
  const dados = d.outro != null ? `[${d.nat}] e [${d.outro}] → ${md.modo > 0 ? 'fica o maior' : 'fica o menor'}: ${d.nat}` : `[${d.nat}]`;
  toast(`<i data-ico="sword"></i> ${esc(s.it ? s.it.nome : 'Desarmado')}: d20 ${dados} ${ap.partes.map(([r, v]) => `${sn(v)} <span class="mut">(${esc(r.split(' (')[0])})</span>`).join(' ')} = <b class="dado">${d.total}</b>
    ${d.crit ? '<br><i data-ico="star"></i> <b>20 natural: Crítico!</b> Acerta sempre e os dados de dano dobram.' : d.falha ? '<br><i data-ico="x"></i> <b>1 natural:</b> erra sempre.' : '<br>Acerta se o total for igual ou maior que a CA do alvo. Pergunte ao Mestre.'}`);
  fim();
};
A.atqMesa = p => {
  const [id, origem, res] = p.split(':');
  const s = comecarAtaque(id, origem);
  if (!s) return;
  R.registrarAtaque(C, s.it, origem, { crit: res === 'crit', falha: false }, { bonusTipo: s.bonusTipo, mag: ui.mag, marcado: ui.alvo.marcado });
  R.marcarResultado(C, res !== 'miss', res === 'crit');
  fim();
};
A.resultado = p => { R.marcarResultado(C, p === 'hit', C.turno.ultimo.crit); fim(); };
A.dmg = () => {
  const ok = R.podeDano(C);
  if (!ok.ok) return bloq(ok);
  const u = C.turno.ultimo, it = ITEM(u.id);
  const dp = R.danoPartes(C, it, { mag: u.mag, bonusTipo: u.bonusTipo, marcado: u.marcado });
  const r = R.rolarDano(C, dp, u.crit);
  u.dano = true;
  if (dp.dados.some(d => d.smite) || (C.smitePend && !R.magia(C.smitePend.n).smite.dado)) C.smitePend = null; // a magia de Destruição foi gasta neste acerto
  const lin = r.linhas.map(l => `${esc(l.rot)}: ${l.dado} [${l.rolls.join(', ')}]${l.rerr.length ? ` <span class="mut">(rerrolou ${l.rerr.join(', ')})</span>` : ''} = ${l.soma} ${esc(l.tipo)}`).concat(r.fixos.map(([n, v]) => `${esc(n)}: ${sn(v)}`));
  const tipos = Object.entries(r.porTipo).filter(([, v]) => v).map(([k, v]) => `${v} ${esc(k)}`).join(', ');
  toast(`<i data-ico="sword"></i> Dano${u.crit ? ' (crítico: dados dobrados)' : ''}: <b class="dado">${r.total}</b> <span class="peq">(${tipos})</span><div class="peq">${lin.join('<br>')}</div>${dp.notas.length ? '<div class="peq mut">' + dp.notas.map(esc).join(' ') + '</div>' : ''}`);
  fim();
};
A.smite = () => {
  const livres = R.espacosMax(C).map((m, i) => m - C.espacosUsados[i]);
  if (!ui.smiteSlot || !livres[ui.smiteSlot - 1]) ui.smiteSlot = livres.findIndex(x => x > 0) + 1; // padrão: menor espaço livre
  const r = R.smite(C, ui.smiteSlot, ui.mau);
  if (!r.ok) return bloq(r);
  toast(`<i data-ico="flame"></i> Destruição Divina (espaço ${ui.smiteSlot}°${r.crit ? ', crítico' : ''}${ui.mau ? ', +1d8 contra o mal' : ''}): ${r.n}d8 [${r.rolls.join(', ')}] = <b class="dado">${r.total}</b> radiante, somado ao dano do ataque. ${ix('smite')}`);
  fim();
};
A.usar = p => {
  const [k, tipo, id] = p.split(':');
  const r = R.usarRecurso(C, k, tipo);
  if (!r.ok) return bloq(r);
  if (id === 'arma-sag') { C.armaSag = true; C.armaSagFim = C.emCombate ? C.rodada + 10 : null; toast(`<i data-ico="spark"></i> Arma Sagrada ativa por 1 minuto (10 rodadas): +${Math.max(1, R.m(C, 'car'))} nos ataques e sua arma vira mágica.`); }
  else if (id === 'voto') { C.voto = true; ui.alvo.voto = true; toast('<i data-ico="target"></i> Voto de Inimizade: vantagem nos ataques contra esse alvo por 1 minuto. Marque "Alvo do Voto" ao atacá-lo.'); }
  else toast(`Usado. Efeitos com teste de resistência usam sua CD ${R.cd(C)}. ${ix('cd')}`);
  fim();
};
A.curaMaos = modo => {
  const el = document.getElementById('cura-pts'), pts = el ? parseInt(el.value, 10) || 0 : 0;
  const r = R.curaPelasMaos(C, pts, modo === 'eu', modo === 'limpar');
  if (!r.ok) return bloq(r);
  toast(modo === 'limpar' ? `<i data-ico="heart"></i> Doença curada ou veneno neutralizado (5 pontos). Poço: ${r.rest}.` : `<i data-ico="heart"></i> Cura pelas Mãos: ${pts} PV${modo === 'eu' ? ' em você' : ' na criatura tocada'}. Poço restante: ${r.rest}. <span class="peq">Dica: 1 ponto já levanta um aliado caído.</span>`);
  fim();
};
A.generica = id => {
  const r = R.acaoGenerica(C, id);
  if (!r.ok) return bloq(r);
  const txt = { disparada: `Disparada: você pode andar mais ${R.desloc(C)} m neste turno.`, esconder: `Role Furtividade: ${sn(R.periciaBonus(C, 'furtividade'))}.`, procurar: `Role Percepção ${sn(R.periciaBonus(C, 'percepcao'))} ou Investigação ${sn(R.periciaBonus(C, 'investigacao'))}.` }[id] || 'Ação registrada.';
  toast(txt); fim();
};
A.manobra = tipo => {
  const r = R.iniciarAtaque(C, 'acao', null);
  if (!r.ok) return bloq(r);
  const b = R.periciaBonus(C, 'atletismo'), d = R.d20(b);
  toast(`<i data-ico="arrow"></i> ${tipo === 'agarrar' ? 'Agarrar' : 'Empurrar'}: Atletismo d20 [${d.nat}] ${sn(b)} = <b class="dado">${d.total}</b> contra o Atletismo ou Acrobacia do alvo. ${tipo === 'empurrar' ? 'Se vencer: derrube o alvo ou empurre 1,5 m.' : 'Se vencer: o alvo fica agarrado (deslocamento 0).'}`);
  fim();
};
A.atqBonus = tipo => { const r = R.liberarAtaqueBonus(C, tipo); if (!r.ok) return bloq(r); toast('Ataque bônus liberado: use "Ataque bônus" no cartão da arma.'); fim(); };
A.talentoUso = p => { const [id, tipo] = p.split(':'); const r = R.gastar(C, tipo); if (!r.ok) return bloq(r); toast(D.talentos.find(t => t.id === id).nome + ': usado.'); fim(); };
A.reacaoUso = () => { const r = R.gastar(C, 'reacao'); if (!r.ok) return bloq(r); toast('Proteção: o ataque contra seu aliado tem desvantagem.'); fim(); };
A.sentinela = () => { if (C.pvAtual !== 0 || usoRestante('sentinela') <= 0) return; C.usos.sentinela++; C.pvAtual = 1; C.morte = { s: 0, f: 0 }; toast('Sentinela Imortal: você fica com 1 PV.'); fim(); };
