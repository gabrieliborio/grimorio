/* Grimório · design system · ícones
   Dois estilos, cada um com a sua função:
   - ico(nome): ícones de LINHA (traço de 2px, grade 24×24, currentColor), herdados do Quest, para a interface: ações, setas, estados.
   - emb(nome): EMBLEMAS preenchidos em tom duplo (grade 32×32), no espírito dos ícones de recompensa do Duolingo e dos
     ícones de item das imagens de referência. Usados em medalhões, slots hexagonais, barras e conquistas.
     A cor vem de currentColor (veja .emb.* em componentes.css); o sombreado é um overlay preto/branco semitransparente.
   Fonte única: a página de referência (index.html) usa este arquivo. */
const IC = {
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  skull: '<path d="M12 3a8 8 0 0 0-5 14.2V20h2v-1.5h1V20h4v-1.5h1V20h2v-2.8A8 8 0 0 0 12 3z"/><circle cx="9" cy="11.5" r="1.7"/><circle cx="15" cy="11.5" r="1.7"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S9 9 12 9zM12 9c2-4 6-4 6-1.5S15 9 12 9z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.5c0-1.1 1.1-1.8 2.5-1.8s2.5.7 2.5 1.8-1.1 1.6-2.5 1.9-2.5.8-2.5 1.9 1.1 1.8 2.5 1.8 2.5-.7 2.5-1.8"/>',
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  castle: '<path d="M4 21V8.5h3V5.5h3v3h4v-3h3v3h3V21z"/><path d="M10 21v-4.5a2 2 0 0 1 4 0V21"/>',
  spark: '<path d="M12 3c.7 4.7 2.6 6.6 7.5 7.5-4.9.9-6.8 2.8-7.5 7.5-.7-4.7-2.6-6.6-7.5-7.5C9.4 9.6 11.3 7.7 12 3z"/><path d="M19 16.5v4M17 18.5h4"/>',
  potion: '<path d="M9 3h6M10 3v5.5L5.5 16.5A2.5 2.5 0 0 0 7.7 20.5h8.6a2.5 2.5 0 0 0 2.2-4L14 8.5V3"/><path d="M7.6 14h8.8"/>',
  tome: '<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a1 1 0 0 0 1 1h13v-3M9.5 7.5h6M9.5 11h4"/>',
  pouch: '<path d="M9 3h6l-1.3 3h-3.4z"/><path d="M10.3 6C6.5 8.8 5 12 5 15a4.5 4.5 0 0 0 4.5 5.5h5A4.5 4.5 0 0 0 19 15c0-3-1.5-6.2-5.3-9"/><path d="M12 11v7M14 12.5c-.4-.8-1.2-1.2-2-1.2-1.1 0-2 .6-2 1.5s.9 1.2 2 1.5 2 .6 2 1.5-.9 1.5-2 1.5c-.8 0-1.6-.4-2-1.2"/>',
  dice: '<path d="M12 2.5l8.5 5v9L12 21.5l-8.5-5v-9z"/><path d="M12 8.5l4 7H8z"/>',
  goblet: '<path d="M7 3h10v5.5a5 5 0 0 1-10 0z"/><path d="M12 13.5V19M8 21h8"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 20h8"/>',
  flame: '<path d="M12 3c.5 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.7 1 2.5 2 2.5C11 8.5 10.5 5.5 12 3z"/>',
  drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  loop: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  scroll: '<path d="M8 20h10a2 2 0 0 0 2-2V6"/><path d="M6 4h12a2 2 0 0 1 2 2"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2z"/><path d="M8 8v10a2 2 0 0 1-4 0"/><path d="M12 9h4M12 13h4"/>',
  wand: '<path d="M5 19L16 8"/><path d="M14 6l4 4"/><path d="M18 3v3M16.5 4.5h3M20 9v2M19 10h2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
};
const EM = {
  coracao: '<path d="M16 28C6 20 3 15 3 10.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 13 2.5C29 15 26 20 16 28z"/><path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round" d="M7.5 11a3.5 3.5 0 0 1 2.5-3.3"/>',
  gota: '<path d="M16 3c5 6.5 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9.5 9-16z"/><path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round" d="M11 20a5 5 0 0 0 2.5 4"/>',
  faisca: '<path d="M16 2c1.2 8 4 11 12 14-8 3-10.8 6-12 14-1.2-8-4-11-12-14 8-3 10.8-6 12-14z"/><path fill="#fff" fill-opacity=".35" d="M16 2c1.2 8 4 11 12 14H16z"/>',
  moeda: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="9.5" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/><path fill="#000" fill-opacity=".22" d="M16 9l5 7-5 7-5-7z"/>',
  escudo: '<path d="M16 2l11 4v9c0 7-5 12-11 15C10 27 5 22 5 15V6z"/><path fill="#000" fill-opacity=".18" d="M16 2v28C10 27 5 22 5 15V6z"/><path fill="#fff" fill-opacity=".65" d="M14.5 9h3v4h4v3h-4v6h-3v-6h-4v-3h4z"/>',
  espada: '<g transform="rotate(45 16 16) translate(0 1)"><path d="M16 1l3 4v15h-6V5z"/><path fill="#fff" fill-opacity=".35" d="M16 1l3 4v15h-3z"/><rect x="9" y="20" width="14" height="3.5" rx="1.7"/><rect x="14.5" y="23" width="3" height="5"/><circle cx="16" cy="29" r="2"/></g>',
  pocao: '<path d="M12 3h8v2h-1v5l6 11a4 4 0 0 1-3.5 6h-11A4 4 0 0 1 7 21l6-11V5h-1z"/><path fill="#fff" fill-opacity=".38" d="M9.5 19h13l2.5 4.5A3 3 0 0 1 22.5 28h-13A3 3 0 0 1 7 23.5z"/><rect x="11" y="2" width="10" height="3.5" rx="1" fill="#000" fill-opacity=".3"/>',
  tomo: '<rect x="6" y="3" width="20" height="26" rx="3"/><rect x="6" y="3" width="5" height="26" rx="2" fill="#000" fill-opacity=".22"/><path fill="#fff" fill-opacity=".7" d="M18 10l1.6 3.3 3.6.5-2.6 2.5.6 3.6L18 18.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/>',
  d20: '<path d="M16 2l12 7v14l-12 7L4 23V9z"/><path fill="#fff" fill-opacity=".38" d="M16 8l6 11H10z"/><path fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.5" stroke-linejoin="round" d="M16 2v6M4 9l6 10M28 9l-6 10M10 19l6 11M22 19l-6 11M10 19h12"/>',
  chave: '<g transform="rotate(45 16 16)"><circle cx="16" cy="7" r="5.5"/><rect x="14" y="10" width="4" height="19" rx="1.5"/><rect x="18" y="22" width="5" height="3"/><rect x="18" y="17" width="4" height="3"/><circle cx="16" cy="7" r="2" fill="#000" fill-opacity=".3"/></g>',
  trofeu: '<path d="M9 4h14v9a7 7 0 0 1-14 0z"/><path fill="none" stroke="currentColor" stroke-width="2.5" d="M9 7H4.5v2A5 5 0 0 0 9.5 14M23 7h4.5v2a5 5 0 0 1-5 5"/><rect x="14" y="19" width="4" height="5"/><rect x="9" y="24" width="14" height="4" rx="2"/><path fill="#000" fill-opacity=".15" d="M16 4h7v9a7 7 0 0 1-7 7z"/>',
  bau: '<path d="M3 14a8 8 0 0 1 8-8h10a8 8 0 0 1 8 8z"/><rect x="3" y="15.5" width="26" height="12" rx="3"/><rect x="13" y="12" width="6" height="8" rx="2" fill="#000" fill-opacity=".25"/>',
  estrela: '<path d="M16 3l4.1 8.4 9.2 1.3-6.7 6.5 1.6 9.2L16 24l-8.2 4.4 1.6-9.2-6.7-6.5 9.2-1.3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path fill="#fff" fill-opacity=".35" d="M16 3l4.1 8.4L16 13z"/>',
  pergaminho: '<rect x="7" y="6" width="18" height="20"/><rect x="5" y="3" width="22" height="6" rx="3"/><rect x="5" y="23" width="22" height="6" rx="3"/><rect x="5" y="3" width="22" height="6" rx="3" fill="#000" fill-opacity=".18"/><rect x="5" y="23" width="22" height="6" rx="3" fill="#000" fill-opacity=".18"/><path fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2" stroke-linecap="round" d="M11 13h10M11 17h10M11 21h6"/>',
  chama: '<path d="M16 2c1 5.5 8 8.5 8 17a8 8 0 0 1-16 0c0-3 1.5-5.2 3-6.6.3 2.1 1.2 3.1 2.2 3.6C13 11.5 14.2 6.3 16 2z"/><path fill="#fff" fill-opacity=".45" d="M16 18c2 2.5 4.2 3.8 4.2 6.5a4.2 4.2 0 0 1-8.4 0c0-1.6.8-2.7 1.7-3.5.3 1.1.9 1.7 1.5 1.8.2-1.6.4-3.3 1-4.8z"/>',
  cadeado: '<rect x="6" y="14" width="20" height="14" rx="4"/><path fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" d="M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14"/><rect x="14.5" y="19" width="3" height="5" rx="1.5" fill="#000" fill-opacity=".3"/>',
  certo: '<path d="M12.5 26L3 16.5l4.2-4.2 5.3 5.3L24.8 5.3 29 9.5z"/><path fill="#fff" fill-opacity=".35" d="M3 16.5l4.2-4.2 5.3 5.3L24.8 5.3 26.9 7.4 12.5 21.8z"/>',  // acerto em slot ou waypoint; na interface use ico('check')
};

const ico = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const emb = n => `<svg class="emb ${n}" viewBox="0 0 32 32" aria-hidden="true">${EM[n]}</svg>`;

// <i data-ico="nome"> e <i data-emb="nome"> viram o SVG correspondente
const paintIcons = (root = document) => {
  root.querySelectorAll('[data-ico]').forEach(e => e.outerHTML = ico(e.dataset.ico));
  root.querySelectorAll('[data-emb]').forEach(e => e.outerHTML = emb(e.dataset.emb));
};

// qual emblema representa cada coisa do jogo de mesa
const ATTR_EMB = { saude: 'coracao', mana: 'gota', xp: 'faisca', moeda: 'moeda', defesa: 'escudo', ataque: 'espada' };
const ITEM_EMB = { arma: 'espada', armadura: 'escudo', pocao: 'pocao', livro: 'tomo', chave: 'chave', pergaminho: 'pergaminho', tesouro: 'bau', dado: 'd20' };
