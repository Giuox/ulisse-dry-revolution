import { carrello, pronto } from './layout.js';
import { svgSeminiera } from './seminiera.js';
import { CONFIG } from './config.js';
import './calcolatore-ui.js';

// Banda della hero: una fila di alveoli, metà piene
const band = document.querySelector('[data-seminiera-band]');
if (band) band.innerHTML = svgSeminiera({ colonne: 12, righe: 1, piene: 7 });

// Tab dello showcase (tastiera: frecce sinistra/destra)
document.querySelectorAll('[data-tabs]').forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const select = (t) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });
});

// "Aggiungi una seminiera"
document.querySelectorAll('[data-aggiungi-uno]').forEach((b) => {
  b.addEventListener('click', () => {
    carrello.aggiungi(CONFIG.sku, 1);
    const t = b.innerHTML;
    b.textContent = 'Aggiunta al carrello';
    setTimeout(() => { b.innerHTML = t; }, 1600);
  });
});

await pronto;
const ctaTray = document.querySelector('[data-cta-tray]');
if (ctaTray) ctaTray.innerHTML = svgSeminiera({ piene: 52 });
