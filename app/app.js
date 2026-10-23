// Ponto de entrada: renderização e eventos.
function render() {
  const y = window.scrollY;
  topo();
  if (ui.login || ui.erroBanco) { document.getElementById('app').innerHTML = telaBanco(); return; }
  const h = C ? (TELAS[ui.aba] || TELAS.ficha)() : telaCriacao();
  document.getElementById('app').innerHTML = C && ui.aba === 'combate' ? `<div class="palco mesa">${h}</div>` : h; // combate acontece na mesa de jogo
  paintIcons();
  window.scrollTo(0, y);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  const f = A[el.dataset.a];
  if (f) f(el.dataset.p, el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-c]');
  if (!el) return;
  const f = A[el.dataset.c];
  if (f) f(el.value, el);
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('modal').hidden) A.fecharModal(); });

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lg-senha') A.entrar(); });

// sem banco configurado (testes, uso local) o personagem vem do navegador; com banco, só depois do login
async function iniciar() {
  if (!DB.ativo) { C = carregar(); return render(); }
  ui.login = !(await DB.sessao()); ui.erroBanco = '';
  if (!ui.login) { try { const d = await DB.carregar(); C = d ? migrar(d) : null; } catch (e) { ui.erroBanco = e.message || String(e); } }
  render();
}
iniciar();
