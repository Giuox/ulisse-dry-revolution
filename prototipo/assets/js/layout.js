import { creaCarrello } from './carrello.js';
import { avviaMotion } from './motion.js';

document.documentElement.classList.add('js');
export const carrello = creaCarrello();

async function inietta(el) {
  try {
    const res = await fetch(`partials/${el.dataset.partial}.html`);
    if (res.ok) el.innerHTML = await res.text();
  } catch { /* senza server il partial resta vuoto: la pagina resta leggibile */ }
}

function aggiornaBadge() {
  const n = carrello.totali().pezzi;
  document.querySelectorAll('[data-cart-count]').forEach((b) => { b.textContent = n; });
}

function linkAttivo() {
  const pagina = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach((a) => {
    if (a.getAttribute('href') === pagina) a.setAttribute('aria-current', 'page');
  });
}

function menu() {
  const btn = document.querySelector('.menu-toggle');
  const nav = document.getElementById('menu');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Chiudi' : 'Menu';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { btn.click(); btn.focus(); }
  });
}

export const pronto = (async () => {
  await Promise.all([...document.querySelectorAll('[data-partial]')].map(inietta));
  linkAttivo();
  menu();
  try {
    aggiornaBadge();
    carrello.onChange(aggiornaBadge);
    window.addEventListener('storage', aggiornaBadge);
  } finally {
    // Anche se qualcosa sopra fallisce, il motion deve partire: altrimenti i blocchi [data-reveal] restano invisibili.
    document.querySelectorAll('.acc, .word-grid, .garden-grid, .ba-pair, .reviews, .split-hero-text, .forms, .season-grid, .vassoi-wrap, .compare-table tbody, .legal').forEach((el) => el.setAttribute('data-reveal', ''));
    avviaMotion();
  }
})();
