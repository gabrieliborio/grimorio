// Núcleo da interface: estado, utilitários e ações compartilhadas.
const KEY = 'grimorio-paladino-v1';
let C = null; // personagem atual
const ui = { aba: 'ficha', prep: false, lv: {}, smiteSlot: 0, mau: false, mag: false, alvo: { marcado: false, voto: false }, dificil: false, cast: null, cdConc: 0, ultDano: 0, hist: [], cria: null, filtro: 'todas', pos: null, login: false, nuvem: '', versoes: null, erroBanco: '' };
const A = {}; // ações chamadas pelos botões (data-a) e campos (data-c)
const TELAS = {}; // abas: nome -> função que devolve HTML

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sn = R.sinal;

// completa campos de versões antigas do app
function migrar(c) {
  c.contadores = c.contadores || []; c.condicoes = c.condicoes || []; c.salvaExtra = c.salvaExtra || [];
  c.espacosUsados = c.espacosUsados || [0, 0, 0, 0, 0]; c.idSeq = c.idSeq || 100;
  c.turno = Object.assign(R.turnoVazio(), c.turno && typeof c.turno.mov === 'number' ? c.turno : {});
  ['emCombate', 'armaSag', 'voto', 'trocaLiberada'].forEach(k => { c[k] = !!c[k]; });
  c.rodada = c.rodada || 0; c.concFim = c.concFim || null; c.smitePend = c.smitePend || null; c.armaSagFim = c.armaSagFim || null;
  c.v = 2;
  return c;
}
function salvar() { if (DB.ativo) return DB.agendar(); try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { /* sem armazenamento: segue sem salvar */ } }
function carregar() {
  try { const s = localStorage.getItem(KEY); return s ? migrar(JSON.parse(s)) : null; } catch (e) { return null; }
}
function fim() { salvar(); render(); }

// mensagem na barra inferior (com histórico)
function toast(html, cor = 'petroleo', icone = 'info') {
  ui.hist.unshift(html); ui.hist = ui.hist.slice(0, 8);
  const t = document.getElementById('toast');
  t.hidden = false;
  t.className = 'c-' + cor;
  t.innerHTML = `<div class="in retorno"><span class="retorno-ic">${ico(icone)}</span><div class="txt"><div>${html}</div>` +
    (ui.hist.length > 1 ? `<details class="hist"><summary>anteriores</summary>${ui.hist.slice(1, 6).map(x => `<div>${x}</div>`).join('')}</details>` : '') + '</div><button data-a="fecharToast">Fechar</button></div>';
  paintIcons(t);
}
A.fecharToast = () => { document.getElementById('toast').hidden = true; };
const bloq = r => { toast(r.msg, 'lacre', 'x'); return false; }; // mostra o motivo de uma regra impedir a ação

function pip(cls, acao, p) { return `<button class="pip ${cls}" data-a="${acao}" data-p="${p}" aria-label="marcador"></button>`; }
function chip(t, c = '') { return `<span class="chip ${c}">${t}</span>`; }
function usoRestante(k) {
  if (k === 'cura') return R.poco(C) - C.usos.cura;
  return R.usosMax(C, k) - (C.usos[k] || 0);
}
// botão que fica cinza com o motivo quando a regra não permite
const REPETIDAS = ['Você já usou sua ação neste turno.', 'Você já usou sua ação bônus neste turno.']; // já aparecem no título da seção
function btnRegra(rotulo, acao, p, check, cls = '') {
  if (check.ok) return `<button class="btn ${cls}" data-a="${acao}" data-p="${esc(p)}">${rotulo}</button>`;
  const b = `<button class="btn ${cls}" disabled title="${esc(check.msg)}">${rotulo}</button>`;
  return REPETIDAS.includes(check.msg) ? b : b + `<div class="motivo"><i data-ico="lock"></i> ${esc(check.msg)}</div>`;
}

// ---------- ações de PV ----------
A.dano = () => {
  const n = parseInt(document.getElementById('pv-n').value, 10);
  if (!(n > 0)) return toast('Digite quanto dano você recebeu.', 'lacre', 'x');
  const antes = C.pvAtual, r = R.dano(C, n);
  let msg = `Você recebeu <b>${n}</b> de dano. PV: ${antes} → <b>${C.pvAtual}</b>.`;
  if (r.cdConc) { ui.cdConc = r.cdConc; ui.ultDano = r.sofrido; msg += `<br><i data-ico="eye"></i> Você está concentrado em <b>${esc(C.concentracao)}</b>: faça um teste de resistência de Constituição <b>CD ${r.cdConc}</b> (10 ou metade do dano, o maior). ${ix('conc')}`; }
  if (r.perdeuConc) msg += `<br>Ao cair inconsciente você perdeu a concentração em ${esc(r.perdeuConc)}.`;
  if (r.mortoInstantaneo) msg += '<br><i data-ico="skull"></i> Dano maciço: o dano que passou de 0 PV é igual ou maior que seus PV máximos. Pela regra, você morre na hora (fale com o Mestre).';
  else if (r.caiu) msg += `<br><i data-ico="alert"></i> Você caiu a 0 PV! Fica inconsciente e faz testes contra a morte. ${ix('morte')}`;
  if (r.falhaMorte) msg += '<br><i data-ico="alert"></i> Sofrer dano a 0 PV conta como uma falha no teste contra a morte (duas, se foi crítico).';
  if (r.mortoInstantaneo) C.morte.f = 3;
  toast(msg, 'lacre', 'heart'); fim();
};
A.cura = () => {
  const n = parseInt(document.getElementById('pv-n').value, 10);
  if (!(n > 0)) return toast('Digite quantos PV foram curados.', 'lacre', 'x');
  if (R.morto(C)) return bloq({ msg: 'Personagem morto não pode ser curado. Só magias como Revivificar.' });
  R.cura(C, n); toast(`Você recuperou PV. Agora: <b>${C.pvAtual}</b>/${R.maxPV(C)} (não passa do máximo).`, 'musgo', 'heart'); fim();
};
A.temp = () => {
  const n = parseInt(document.getElementById('pv-n').value, 10);
  if (!(n >= 0)) return;
  const antes = C.pvTemp; C.pvTemp = Math.max(C.pvTemp, n);
  toast(`PV temporários: ${C.pvTemp}. ${n < antes ? 'Você já tinha mais, então ficou com o maior (eles não se somam).' : ''} ${ix('temp')}`); fim();
};
A.pararConc = () => { R.encerrarConc(C); ui.cdConc = 0; fim(); };
A.trConc = () => {
  const b = R.salva(C, 'con'), d = R.d20(b), cd = ui.cdConc || 10;
  toast(`<i data-ico="eye"></i> Teste de Constituição: d20 [${d.nat}] ${sn(b)} = <b>${d.total}</b> contra CD ${cd}: ${d.total >= cd ? '<b>manteve</b> a concentração' : '<b>perdeu</b> a concentração'}.`);
  if (d.total < cd) R.encerrarConc(C);
  ui.cdConc = 0; fim();
};
A.morte = () => {
  const r = R.testeMorte(C);
  if (!r.ok) return bloq(r);
  const t = { vinte: '→ <b>20 natural!</b> Você volta com 1 PV.', um: '→ <b>1 natural</b>: conta duas falhas.', sucesso: '→ sucesso (10 ou mais).', falha: '→ falha (9 ou menos).' }[r.res];
  let msg = `<i data-ico="skull"></i> Teste contra a morte: d20 [${r.d}] ${t}`;
  if (C.morte.s >= 3) msg += '<br><i data-ico="check"></i> Três sucessos: você está <b>estável</b> (inconsciente, mas não morre). Recupera 1 PV em 1d4 horas.';
  if (R.morto(C)) msg += '<br><i data-ico="skull"></i> Três falhas: você <b>morreu</b>. Revivificar funciona até 1 minuto depois (diamante de 300 po).';
  toast(msg); fim();
};
A.cond = nome => {
  const i = C.condicoes.indexOf(nome);
  if (i >= 0) C.condicoes.splice(i, 1);
  else {
    C.condicoes.push(nome);
    if (R.INCAP.includes(nome) && C.concentracao) { toast(`${nome}: você fica incapacitado e perde a concentração em ${esc(C.concentracao)}.`); R.encerrarConc(C); }
  }
  fim();
};
A.exaustao = p => { C.exaustao = Math.max(0, Math.min(6, C.exaustao + +p)); if (C.exaustao >= 6) { C.morte.f = 3; toast('<i data-ico="skull"></i> Exaustão nível 6: morte.'); } fim(); };
A.xp = v => { C.xp = Math.max(0, parseInt(v, 10) || 0); fim(); };
A.nome = v => { C.nome = v.trim() || C.nome; fim(); };
A.aba = p => { ui.aba = p; render(); window.scrollTo(0, 0); };
A.rolar = () => {
  const ex = document.getElementById('rol-ex').value.trim();
  if (!/\d/.test(ex)) return toast('Escreva uma rolagem, por exemplo 2d6+3');
  const r = R.rolar(ex);
  toast(`<i data-ico="dice"></i> ${esc(ex)}: ${r.partes.map(p => p.tipo === 'dado' ? `${p.txt} [${p.rolls.join(', ')}]` : p.txt).join(' ')} = <b class="dado">${r.total}</b>`);
};

// tema Dia/Noite: segue o sistema até a pessoa escolher (preferência só deste navegador)
const TEMA = 'grimorio-tema';
try { const t = localStorage.getItem(TEMA); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* sem armazenamento: segue o sistema */ }
const temaEscuro = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
function botaoTema() { return `<button class="icone-btn" data-a="tema" aria-label="${temaEscuro() ? 'Usar tema Dia' : 'Usar tema Noite'}" title="Trocar tema">${ico(temaEscuro() ? 'sun' : 'moon')}</button>`; }
A.tema = () => {
  const t = temaEscuro() ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(TEMA, t); } catch (e) { /* segue sem lembrar */ }
  render();
};
