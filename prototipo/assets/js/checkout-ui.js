import { carrello, pronto } from './layout.js';
import { segnalaErrore, pulisciErrori } from './errori.js';
import { CONFIG } from './config.js';
import { formatEuro } from './calcolo.js';
import { prossimaPartenza } from './spedizione.js';

const partenza = () => prossimaPartenza(new Date());

function riepilogo(box, { conBottone }) {
  const t = carrello.totali();
  const manca = Math.max(0, CONFIG.spedizione.gratisDa - t.subtotale);
  const perc = Math.min(100, Math.round((t.subtotale / CONFIG.spedizione.gratisDa) * 100));
  box.innerHTML = `
    <h2 class="h-step">Riepilogo</h2>
    <dl class="totals">
      <div><dt>Seminiere</dt><dd>${t.pezzi}</dd></div>
      <div><dt>Subtotale</dt><dd>${formatEuro(t.subtotale)}</dd></div>
      <div><dt>Spedizione</dt><dd>${t.spedizione === 0 ? 'Gratuita' : formatEuro(t.spedizione)}</dd></div>
      <div class="totals-big"><dt>Totale</dt><dd>${formatEuro(t.totale)}</dd></div>
    </dl>
    <div class="free-ship">
      <p class="small">${manca > 0 ? `Mancano ${formatEuro(manca)} alla spedizione gratuita.` : 'Spedizione gratuita raggiunta.'}</p>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${perc}" aria-label="Verso la spedizione gratuita"><span style="width:${perc}%"></span></div>
    </div>
    <p class="small">Ordina entro ${partenza().scadenza}: parte <strong>${partenza().etichetta}</strong>. Serve qualcuno in casa alla consegna.</p>
    ${conBottone ? '<a class="btn btn--lg btn--full checkout-button" href="checkout.html">Vai al checkout</a>' : '<button class="btn btn--lg btn--full" type="submit">Conferma ordine</button>'}`;
}

function paginaCarrello() {
  const righe = document.querySelector('[data-righe]');
  const box = document.querySelector('[data-cart] [data-riepilogo]');
  const vuoto = document.querySelector('[data-vuoto]');
  const layout = document.querySelector('[data-cart]');
  const render = () => {
    const r = carrello.righe();
    const isVuoto = r.length === 0;
    layout.hidden = isVuoto; vuoto.hidden = !isVuoto;
    if (isVuoto) return;
    // Ricordo quale controllo aveva il focus, per ridarglielo dopo il ridisegno (tastiera e lettori di schermo).
    const att = document.activeElement;
    const rigaAtt = righe.contains(att) ? att.closest('[data-sku]')?.dataset.sku : null;
    const sel = !rigaAtt ? null : att.matches('[data-d]') ? `[data-d="${att.dataset.d}"]` : att.matches('[data-q]') ? '[data-q]' : '[data-rimuovi]';
    righe.innerHTML = r.map((x) => `
      <div class="cart-row" data-sku="${x.sku}">
        <div class="cart-row-name"><h2 class="h-step">${x.nome}</h2><p class="small muted">${formatEuro(x.prezzoUnitario)} a seminiera</p></div>
        <div class="qty"><button type="button" data-d="-1" aria-label="Diminuisci">−</button><input type="number" min="0" value="${x.qta}" aria-label="Quantità" data-q><button type="button" data-d="1" aria-label="Aumenta">+</button></div>
        <p class="cart-row-tot">${formatEuro(x.totale)}</p>
        <button class="link-btn" type="button" data-rimuovi>Rimuovi</button>
      </div>`).join('');
    riepilogo(box, { conBottone: true });
    if (rigaAtt) {
      const riga = [...righe.querySelectorAll('[data-sku]')].find((x) => x.dataset.sku === rigaAtt);
      (riga?.querySelector(sel) || righe.querySelector('[data-q]'))?.focus();
    }
  };
  righe.addEventListener('click', (e) => {
    const row = e.target.closest('[data-sku]'); if (!row) return;
    const sku = row.dataset.sku;
    const q = Number(row.querySelector('[data-q]').value) || 0;
    if (e.target.closest('[data-d]')) carrello.imposta(sku, q + Number(e.target.closest('[data-d]').dataset.d));
    if (e.target.closest('[data-rimuovi]')) carrello.rimuovi(sku);
  });
  righe.addEventListener('change', (e) => {
    if (!e.target.matches('[data-q]')) return;
    carrello.imposta(e.target.closest('[data-sku]').dataset.sku, e.target.value);
  });
  carrello.onChange(render);
  render();
}

function paginaCheckout() {
  const form = document.querySelector('[data-checkout]');
  const box = form.querySelector('[data-riepilogo]');
  if (carrello.totali().pezzi === 0) { location.replace('carrello.html'); return; }
  riepilogo(box, { conBottone: false });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    pulisciErrori(form);
    let primo = null;
    form.querySelectorAll('[required]').forEach((i) => {
      const ok = i.type === 'checkbox' ? i.checked : i.checkValidity() && i.value.trim() !== '';
      if (!ok) {
        segnalaErrore(i, i.type === 'checkbox' ? 'Conferma che qualcuno riceverà le piante.' : i.name === 'cap' ? 'Inserisci un CAP di 5 cifre.' : i.type === 'email' && i.value.trim() ? 'Inserisci un\'email valida.' : 'Campo obbligatorio.');
        primo ??= i;
      }
    });
    if (primo) { primo.focus(); return; }
    carrello.svuota();
    location.href = `grazie.html?n=UDR-${Date.now().toString().slice(-8)}`;
  });
}

function paginaGrazie() {
  const n = new URLSearchParams(location.search).get('n') || 'UDR-PROVA';
  document.querySelector('[data-ordine]').textContent = n.replace(/[^A-Z0-9-]/gi, '');
  document.querySelector('[data-partenza]').textContent = partenza().etichetta;
}

if (document.querySelector('[data-cart]')) paginaCarrello();
if (document.querySelector('[data-checkout]')) paginaCheckout();
if (document.querySelector('[data-ordine]')) paginaGrazie();
await pronto;
