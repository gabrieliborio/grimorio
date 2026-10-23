// Ponto de entrada: renderização e eventos.
function render() {
  const y = window.scrollY;
  topo();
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

C = carregar();
render();
