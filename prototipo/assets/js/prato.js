import { carrello, pronto } from './layout.js';
import { svgSeminiera } from './seminiera.js';
import { CONFIG } from './config.js';
import { formatEuro } from './calcolo.js';
import { prossimaPartenza } from './spedizione.js';
import './calcolatore-ui.js';
import { volaAlCarrello } from './carrello-fx.js';

const hero = document.querySelector('[data-tray-hero]');
if (hero) hero.innerHTML = svgSeminiera({ piene: 84, titolo: 'Seminiera da 84 alveoli' });

document.querySelector('[data-prezzo-singolo]').textContent = formatEuro(CONFIG.prezzoBase);
const s = CONFIG.scaglioniB2C;
document.querySelector('[data-tiers]').innerHTML = s.map((t, i) => {
  const fino = s[i + 1] ? `${t.min}–${s[i + 1].min - 1}` : `${t.min} e oltre`;
  return `<tr><td>${fino}</td><td>${formatEuro(t.prezzo)}</td></tr>`;
}).join('');

const p = prossimaPartenza(new Date());
document.querySelector('[data-partenza-testo]').textContent = `Ordina entro ${p.scadenza}: parte ${p.etichetta}.`;

const qty = document.querySelector('[data-qty-input]');
document.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
  qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + Number(b.dataset.qty));
}));
const add = document.querySelector('[data-aggiungi-qty]');
add.addEventListener('click', () => {
  const n = Math.max(1, parseInt(qty.value, 10) || 1);
  carrello.aggiungi(CONFIG.sku, n);
  volaAlCarrello(add, n);
  add.textContent = `${n} aggiunte al carrello`;
  add.classList.add('is-done');
  setTimeout(() => { add.textContent = 'Aggiungi al carrello'; add.classList.remove('is-done'); }, 1800);
});

await pronto;
