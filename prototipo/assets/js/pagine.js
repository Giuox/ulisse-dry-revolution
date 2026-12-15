import { pronto } from './layout.js';
import { svgSeminiera } from './seminiera.js';
import { segnalaErrore, pulisciErrori } from './errori.js';

document.querySelectorAll('[data-tray]').forEach((el) => {
  el.innerHTML = svgSeminiera({ piene: Number(el.dataset.tray) || 84 });
});

// Form simulati: niente invio, solo conferma
document.querySelectorAll('form[data-simulato]').forEach((f) => {
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    pulisciErrori(f);
    let primo = null;
    f.querySelectorAll('[required]').forEach((i) => {
      const ok = i.type === 'checkbox' ? i.checked : i.checkValidity() && i.value.trim() !== '';
      if (!ok) {
        segnalaErrore(i, i.dataset.errore || 'Campo obbligatorio.');
        primo ??= i;
      }
    });
    if (primo) { primo.focus(); return; }
    const ok = document.createElement('div');
    ok.className = 'notice notice--info'; ok.setAttribute('role', 'status');
    ok.innerHTML = `<p>${f.dataset.simulato}</p>`;
    f.replaceWith(ok);
  });
});

await pronto;
