// Criação do personagem (primeira vez).
const VALORES = [15, 14, 13, 12, 10, 8];
function criaDef() {
  return { nome: '', racaId: 'humano', antId: 'nobre', base: { for: 15, car: 14, con: 13, sab: 12, des: 10, int: 8 }, livres: [], pc: [], pe: [], tal: '', talAttr: '', e1: 'A', a1: 'Espada Longa', a2: 'Machado de Batalha', e2: 'A', as: 'Maça', e3: 'sacerdote' };
}
const opts = (lista, sel) => lista.map(([v, n]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');

function telaCriacao() {
  if (!ui.cria) ui.cria = criaDef();
  const X = ui.cria, raca = D.racas.find(r => r.id === X.racaId), ant = D.antecedentes.find(a => a.id === X.antId);
  const jaTem = new Set([...ant.per, ...(raca.pericias || [])]);
  const final = {}; D.attrs.forEach(([k]) => { final[k] = X.base[k] + (raca.bonus[k] || 0) + (X.livres.includes(k) ? 1 : 0); });
  let h = `<div class="card"><h2 style="margin-top:0">Crie seu Paladino</h2><p>Vamos montar sua ficha em poucos passos. Não se preocupe: as sugestões já são boas para quem está começando. Tudo pode ser ajustado depois.</p></div>`;
  h += `<h2>1. Nome</h2><div class="card"><input type="text" data-c="criaSet" data-k="nome" value="${esc(X.nome)}" placeholder="Nome do personagem" style="width:100%"></div>`;
  h += `<h2>2. Raça</h2><div class="card"><select data-c="criaRaca" style="width:100%">${opts(D.racas.map(r => [r.id, r.nome]), X.racaId)}</select>
    <ul class="peq">${raca.tracos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="peq"><b>Bônus de atributo:</b> ${Object.entries(raca.bonus).map(([k, n]) => `${R.nomeAttr(k)} +${n}`).join(', ') || '—'}${raca.livres ? ` + ${raca.livres}× (+1) à sua escolha` : ''}</p>`;
  if (raca.livres) h += `<div class="linha">${D.attrs.filter(([k]) => !(raca.excluiLivre || []).includes(k)).map(([k, n]) => `<label class="chip ${X.livres.includes(k) ? 'sel' : ''}"><input type="checkbox" data-c="criaTog" data-k="livres" data-max="${raca.livres}" value="${k}" ${X.livres.includes(k) ? 'checked' : X.livres.length >= raca.livres ? 'disabled' : ''}> ${n} +1</label>`).join('')}</div>`;
  if (raca.extraPer) h += `<p class="peq">Escolha ${raca.extraPer} perícia(s) extra(s) (${X.pe.length}/${raca.extraPer}):</p><div class="linha">${D.pericias.filter(([id]) => !jaTem.has(id) && !X.pc.includes(id)).map(([id, n]) => `<label class="chip ${X.pe.includes(id) ? 'sel' : ''}"><input type="checkbox" data-c="criaTog" data-k="pe" data-max="${raca.extraPer}" value="${id}" ${X.pe.includes(id) ? 'checked' : X.pe.length >= raca.extraPer ? 'disabled' : ''}> ${n}</label>`).join('')}</div>`;
  if (raca.talento) {
    const tl = D.talentos.filter(t => !t.pre);
    h += `<p class="peq">Escolha 1 talento (★ = indicado):</p><select data-c="criaSet" data-k="tal" style="width:100%"><option value="">escolha…</option>${tl.map(t => `<option value="${t.id}" ${X.tal === t.id ? 'selected' : ''}>${t.rec ? '★ ' : ''}${esc(t.nome)}</option>`).join('')}</select>`;
    const t = D.talentos.find(x => x.id === X.tal);
    if (t) h += `<p class="peq">${esc(t.desc)}</p>`;
    if (t && t.asi && t.asi.length > 1) h += `<div class="linha">+1 em: <select data-c="criaSet" data-k="talAttr">${t.asi.map(a => `<option value="${a}" ${X.talAttr === a ? 'selected' : ''}>${R.nomeAttr(a)}</option>`).join('')}</select></div>`;
  }
  h += '</div>';
  h += `<h2>3. Antecedente</h2><div class="card"><select data-c="criaSet" data-k="antId" style="width:100%">${opts(D.antecedentes.map(a => [a.id, a.nome]), X.antId)}</select>
    <p class="peq"><b>Perícias:</b> ${ant.per.map(id => D.pericias.find(p => p[0] === id)[1]).join(' e ')}<br><b>${esc(ant.car)}:</b> ${esc(ant.cd)}<br><b>Equipamento:</b> ${ant.itens.map(esc).join(', ')} e ${ant.po} po.</p></div>`;
  h += `<h2>4. Atributos</h2><div class="card"><p class="peq mut">Distribua os valores 15, 14, 13, 12, 10 e 8 (cada um só pode ser usado uma vez: escolher um valor já usado troca os dois de lugar). A sugestão foca em Força e Carisma (o ideal do paladino). O bônus da raça é somado depois. O número grande é o valor final; "mod" é o <b>modificador</b> = (valor − 10) ÷ 2, arredondado para baixo: é ele que você soma nas rolagens. O personagem nasce no nível 1: se sua ficha é de nível maior, os aumentos de atributo (nível 4, 8…) entram depois, na aba <b>Subir de nível</b>.</p><div class="grade">` +
    D.attrs.map(([k, n]) => `<div class="stat"><div class="k">${n}</div><select data-c="criaAttr" data-k="${k}">${VALORES.map(v => `<option ${X.base[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select><div class="v">${final[k]}</div><div class="s">mod ${sn(R.mod(final[k]))}</div></div>`).join('') + '</div></div>';
  X.pe.forEach(id => jaTem.add(id)); // perícias extras da raça também bloqueiam as da classe
  const disp = D.periciasClasse.filter(id => !jaTem.has(id));
  h += `<h2>5. Perícias do Paladino</h2><div class="card"><p class="peq mut">Escolha 2 (${X.pc.length}/2 escolhidas). Atletismo (Força) é ótima para combate; Persuasão e Intuição ajudam a conversar. Perícias que o antecedente ou a raça já dão ficam bloqueadas (ter duas vezes não soma nada).</p><div class="linha">${D.periciasClasse.map(id => {
    const n = D.pericias.find(p => p[0] === id)[1], bloq = jaTem.has(id);
    return `<label class="chip ${X.pc.includes(id) ? 'sel' : ''}" title="${esc(D.periciaDesc[id])}"><input type="checkbox" data-c="criaTog" data-k="pc" data-max="2" value="${id}" ${X.pc.includes(id) ? 'checked' : ''} ${bloq || (!X.pc.includes(id) && X.pc.length >= 2) ? 'disabled' : ''}> ${n}${bloq ? ' (já tem)' : ''}</label>`; }).join('')}</div>
    <ul class="peq">${disp.map(id => `<li><b>${D.pericias.find(p => p[0] === id)[1]}:</b> ${D.periciaDesc[id]}</li>`).join('')}</ul></div>`;
  const marc = D.armas.filter(a => a.cat === 'marcial' && a.c).map(a => [a.n, `${a.n} (${a.dano})`]), simp = D.armas.filter(a => a.cat === 'simples' && a.c).map(a => [a.n, `${a.n} (${a.dano})`]);
  h += `<h2>6. Equipamento inicial</h2><div class="card"><p class="peq mut">Você sempre começa com cota de malha (CA 16) e um símbolo sagrado.</p>
    <div class="sec">Armas</div>
    <label class="opcao ${X.e1 === 'A' ? 'on' : ''}"><input type="radio" name="e1" data-c="criaSet" data-k="e1" value="A" ${X.e1 === 'A' ? 'checked' : ''}><b>Uma arma marcial + escudo</b> (recomendado: mais defesa)</label>
    <label class="opcao ${X.e1 === 'B' ? 'on' : ''}"><input type="radio" name="e1" data-c="criaSet" data-k="e1" value="B" ${X.e1 === 'B' ? 'checked' : ''}><b>Duas armas marciais</b></label>
    <div class="linha"><select data-c="criaSet" data-k="a1">${opts(marc, X.a1)}</select>${X.e1 === 'B' ? `<select data-c="criaSet" data-k="a2">${opts(marc, X.a2)}</select>` : ''}</div>
    <p class="peq mut">Dica: Espada Longa (1d8, ou 1d10 com 2 mãos) é a escolha clássica. Espada Grande (2d6) causa mais dano, mas não combina com escudo.</p>
    <div class="sec">Arma extra</div>
    <label class="opcao ${X.e2 === 'A' ? 'on' : ''}"><input type="radio" name="e2" data-c="criaSet" data-k="e2" value="A" ${X.e2 === 'A' ? 'checked' : ''}><b>5 azagaias</b> (para arremessar de longe)</label>
    <label class="opcao ${X.e2 === 'B' ? 'on' : ''}"><input type="radio" name="e2" data-c="criaSet" data-k="e2" value="B" ${X.e2 === 'B' ? 'checked' : ''}><b>Uma arma simples corpo a corpo</b></label>
    ${X.e2 === 'B' ? `<select data-c="criaSet" data-k="as">${opts(simp, X.as)}</select>` : ''}
    <div class="sec">Pacote</div>
    <label class="opcao ${X.e3 === 'sacerdote' ? 'on' : ''}"><input type="radio" name="e3" data-c="criaSet" data-k="e3" value="sacerdote" ${X.e3 === 'sacerdote' ? 'checked' : ''}><b>Pacote de sacerdote</b> (velas, incenso, cobertor…)</label>
    <label class="opcao ${X.e3 === 'aventureiro' ? 'on' : ''}"><input type="radio" name="e3" data-c="criaSet" data-k="e3" value="aventureiro" ${X.e3 === 'aventureiro' ? 'checked' : ''}><b>Pacote de aventureiro</b> (corda, tochas, pé de cabra…)</label></div>`;
  h += '<div class="card"><button class="btn p" data-a="criaOk">Criar meu paladino</button></div>';
  return h;
}

A.criaSet = (v, el) => {
  ui.cria[el.dataset.k] = v;
  if (el.dataset.k === 'antId') { const ant = D.antecedentes.find(a => a.id === v); ui.cria.pc = ui.cria.pc.filter(id => !ant.per.includes(id)); ui.cria.pe = ui.cria.pe.filter(id => !ant.per.includes(id)); }
  render();
};
A.criaRaca = v => { Object.assign(ui.cria, { racaId: v, livres: [], pe: [], tal: '', talAttr: '' }); render(); };
A.criaAttr = (v, el) => {
  const k = el.dataset.k, X = ui.cria.base, novo = +v, antigo = X[k];
  const outro = Object.keys(X).find(o => o !== k && X[o] === novo);
  if (outro) X[outro] = antigo;
  X[k] = novo; render();
};
A.criaTog = (v, el) => {
  const arr = ui.cria[el.dataset.k], max = +el.dataset.max, i = arr.indexOf(v);
  if (i >= 0) arr.splice(i, 1);
  else if (arr.length < max) arr.push(v);
  render();
};
A.criaOk = () => {
  const X = ui.cria, raca = D.racas.find(r => r.id === X.racaId);
  if (X.pc.length !== 2) return toast('Escolha exatamente 2 perícias do Paladino.');
  if ((raca.livres || 0) !== X.livres.length) return toast(`Escolha ${raca.livres} atributo(s) para o bônus +1 da raça.`);
  if ((raca.extraPer || 0) !== X.pe.length) return toast(`Escolha ${raca.extraPer} perícia(s) extra(s) da raça.`);
  if (raca.talento && !X.tal) return toast('Escolha um talento.');
  const equip = [{ nome: X.a1, tipo: 'arma', ref: X.a1, eq: true }];
  if (X.e1 === 'A') equip.push({ nome: 'Escudo', tipo: 'escudo', eq: true }); else equip.push({ nome: X.a2, tipo: 'arma', ref: X.a2, eq: false });
  if (X.e2 === 'A') equip.push({ nome: 'Azagaia', tipo: 'arma', ref: 'Azagaia', qtd: 5 }); else equip.push({ nome: X.as, tipo: 'arma', ref: X.as });
  equip.push({ nome: 'Cota de Malha', tipo: 'armadura', ref: 'Cota de Malha', eq: true }, { nome: 'Símbolo sagrado', tipo: 'item' });
  D.pacotes[X.e3].forEach(n => equip.push({ nome: n, tipo: 'item' }));
  const t = D.talentos.find(x => x.id === X.tal);
  C = R.novoPersonagem({ nome: X.nome.trim() || 'Paladino', racaId: X.racaId, antId: X.antId, base: X.base, livres: X.livres, periciasClasse: X.pc, periciasExtras: X.pe, talentoId: X.tal || null, talentoAttr: t && t.asi ? (X.talAttr || t.asi[0]) : null, equip });
  ui.cria = null; ui.aba = 'ficha';
  fim();
  toast('Seu paladino foi criado! Comece pela aba <b>Ficha</b>. Na aba <b>Combate</b> está tudo o que você pode fazer. Ao subir de nível, use <b>Subir de nível</b>.');
};
