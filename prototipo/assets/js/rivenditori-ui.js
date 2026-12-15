import { pronto } from './layout.js';
import { creaCarrello } from './carrello.js';
import { CONFIG } from './config.js';
import { formatEuro } from './calcolo.js';
import { segnalaErrore, pulisciErrori } from './errori.js';
import { REGIONI, validaPiva, filtraPerRegione, verificaOrdineB2B } from './rivenditori-data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const errore = segnalaErrore;
const pulisci = pulisciErrori;

// --- Pagina rivenditori ---
document.querySelectorAll('[data-regioni], [data-filtro-regione]').forEach((sel) => {
  sel.insertAdjacentHTML('beforeend', REGIONI.map((r) => `<option>${esc(r)}</option>`).join(''));
});

const lista = document.querySelector('[data-lista-rivenditori]');
const filtro = document.querySelector('[data-filtro-regione]');
function mostraLista() {
  const r = filtraPerRegione(filtro.value);
  lista.innerHTML = r.length
    ? r.map((x) => `<li class="finder-item"><h3>${esc(x.nome)}</h3><p>${esc(x.tipo)} · ${esc(x.citta)} (${esc(x.provincia)})</p></li>`).join('')
    : `<li class="finder-empty"><p class="lead">Ancora nessun rivenditore qui — diventa il primo della tua zona.</p><a class="btn" href="#diventa">Diventa rivenditore</a></li>`;
}
if (lista && filtro) { filtro.addEventListener('change', mostraLista); mostraLista(); }

const formRiv = document.querySelector('[data-form-rivenditore]');
formRiv?.addEventListener('submit', (e) => {
  e.preventDefault();
  pulisci(formRiv);
  let primo = null;
  formRiv.querySelectorAll('[required]').forEach((i) => {
    let msg = null;
    if (!i.value.trim() || !i.checkValidity()) msg = 'Campo obbligatorio.';
    else if (i.hasAttribute('data-piva') && !validaPiva(i.value)) msg = 'La partita IVA ha 11 cifre.';
    if (msg) { errore(i, msg); primo ??= i; }
  });
  if (primo) { primo.focus(); return; }
  const ok = document.createElement('div');
  ok.className = 'notice notice--info'; ok.setAttribute('role', 'status');
  ok.innerHTML = '<p><strong>Richiesta inviata (simulata).</strong> Ti ricontattiamo dopo la verifica dei dati.</p>';
  formRiv.replaceWith(ok);
});

// --- Area riservata (login finto) ---
const login = document.querySelector('[data-login]');
const area = document.querySelector('[data-area]');
if (login && area) {
  const KEY = 'udr-b2b-utente';
  const leggiUtente = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
  const mostra = () => {
    const u = leggiUtente();
    login.hidden = !!u; area.hidden = !u;
    if (u) document.querySelector('[data-utente]').textContent = u.split('@')[0];
  };
  const formLogin = document.querySelector('[data-form-login]');
  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    pulisci(formLogin);
    const em = formLogin.elements.email, pw = formLogin.elements.password;
    let primo = null;
    if (!em.value.trim()) { errore(em, 'Inserisci l\'email.'); primo = em; }
    if (!pw.value) { errore(pw, 'Inserisci la password.'); primo ??= pw; }
    if (primo) { primo.focus(); return; }
    try { sessionStorage.setItem(KEY, em.value.trim()); } catch { /* resta solo per questa vista */ }
    mostra();
  });
  document.querySelector('[data-logout]').addEventListener('click', () => {
    try { sessionStorage.removeItem(KEY); } catch {}
    mostra();
  });

  const s = CONFIG.scaglioniB2B;
  document.querySelector('[data-listino]').innerHTML = s.map((t, i) => {
    const fino = s[i + 1] ? `${t.min}–${s[i + 1].min - 1}` : `${t.min} e oltre`;
    return `<tr><td>${fino}</td><td>${formatEuro(t.prezzo)}</td></tr>`;
  }).join('');

  const cb2b = creaCarrello({ canale: 'b2b' });
  const formOrd = document.querySelector('[data-ordine-b2b]');
  const riep = document.querySelector('[data-riepilogo-b2b]');
  const qta = formOrd.elements.qta;
  const aggiornaRiep = () => {
    const v = verificaOrdineB2B(qta.value);
    if (!v.ok) { riep.innerHTML = `<p class="esito-sub">${esc(v.errore)}</p>`; return; }
    cb2b.imposta(CONFIG.sku, Number(qta.value));
    const [r] = cb2b.righe();
    riep.innerHTML = `<p class="esito-num">${formatEuro(r.totale)}</p><p class="esito-sub">${r.qta} seminiere a ${formatEuro(r.prezzoUnitario)}</p>`;
  };
  qta.addEventListener('input', aggiornaRiep);
  formOrd.addEventListener('submit', (e) => {
    e.preventDefault();
    pulisci(formOrd);
    const v = verificaOrdineB2B(qta.value);
    if (!v.ok) { errore(qta, v.errore); qta.focus(); return; }
    cb2b.svuota();
    riep.innerHTML = '<div class="notice notice--info" role="status"><p><strong>Ordine inviato (simulato).</strong> Il vivaio ti conferma disponibilità e data di spedizione.</p></div>';
  });
  document.querySelectorAll('[data-download]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); a.textContent += ' — disponibile a breve'; }, { once: true }));
  aggiornaRiep();
  mostra();
}

await pronto;
