import { calcolaPrato, formatEuro } from './calcolo.js';
import { svgSeminiera } from './seminiera.js';
import { CONFIG } from './config.js';
import { carrello } from './layout.js';
import { volaAlCarrello } from './carrello-fx.js';

const MAX_VASSOI = 18;

const AVVISI = {
  ombra: '<div class="notice notice--warn"><p>Ulisse ha bisogno di pieno sole: in ombra non attecchisce bene. <a href="contatti.html">Scrivici</a> e ti consigliamo.</p></div>',
  parziale: '<div class="notice notice--warn"><p>In mezz\'ombra cresce più lento e meno fitto. Mettilo nelle zone che prendono più sole.</p></div>',
  irrigazione: '<div class="notice notice--info"><p>Sopra i 20 m² consigliamo un impianto di irrigazione professionale. <a href="contatti.html#preventivo">Chiedi un preventivo per la posa</a>.</p></div>',
  preventivo: '<div class="notice notice--info"><p>Per un\'area così grande ti conviene un preventivo dedicato: <a href="contatti.html#preventivo">scrivici</a>. Sei un professionista? <a href="rivenditori.html">Area rivenditori</a>.</p></div>'
};

function vassoi(vis, n) {
  if (!vis) return;
  const mostra = Math.min(n, MAX_VASSOI);
  let html = '<div class="vassoi">';
  for (let i = 0; i < mostra; i++) html += `<div class="vassoio" style="--k:${i}">${svgSeminiera({ piene: 84 })}</div>`;
  html += '</div>';
  const resto = n - mostra;
  html += `<p class="vassoi-cap">${n === 0 ? 'Inserisci i metri quadri per vedere le seminiere.' : `${n} ${n === 1 ? 'seminiera' : 'seminiere'} da 84 piantine${resto > 0 ? ` (qui ne vedi ${mostra})` : ''}.`}</p>`;
  vis.innerHTML = html;
}

/** Collega un form [data-calcolatore] al calcolo, alla vista delle seminiere e al carrello. */
export function montaCalcolatore(root) {
  const esito = root.querySelector('[data-esito]');
  const btn = root.querySelector('[data-aggiungi]');
  const vis = root.closest('section')?.querySelector('[data-vis]');
  let ultimo = null;

  const aggiorna = () => {
    const f = new FormData(root);
    const r = calcolaPrato({ area: f.get('area'), modo: f.get('modo') || 'nuovo', sole: f.get('sole') || 'pieno' });
    ultimo = r;
    if (!r.ok) {
      esito.innerHTML = '<p class="esito-sub">Inserisci i metri quadri.</p>';
      btn.hidden = true;
      vassoi(vis, 0);
      return;
    }
    const nome = r.seminiere === 1 ? 'seminiera' : 'seminiere';
    esito.innerHTML =
      `<p class="esito-num">${r.seminiere} ${nome} · ${formatEuro(r.totale)}</p>` +
      `<p class="esito-sub">${r.piantine.toLocaleString('it-IT')} piantine, ${formatEuro(r.prezzoUnitario)} a seminiera.</p>` +
      r.avvisi.map((a) => AVVISI[a]).join('');
    btn.hidden = r.avvisi.includes('ombra');
    btn.textContent = `Aggiungi ${r.seminiere} ${nome} al carrello`;
    vassoi(vis, r.seminiere);
  };

  root.addEventListener('input', aggiorna);
  root.addEventListener('submit', (e) => { e.preventDefault(); });
  btn.addEventListener('click', () => {
    if (!ultimo?.ok || ultimo.avvisi.includes('ombra')) return;
    carrello.aggiungi(CONFIG.sku, ultimo.seminiere);
    volaAlCarrello(btn, ultimo.seminiere);
    const testo = btn.textContent;
    btn.textContent = 'Aggiunte al carrello';
    btn.classList.add('is-done');
    setTimeout(() => { btn.textContent = testo; btn.classList.remove('is-done'); }, 1800);
  });
  aggiorna();
}

document.querySelectorAll('[data-calcolatore]').forEach(montaCalcolatore);
