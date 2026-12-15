import { carrello, pronto } from './layout.js';
import { svgSeminiera } from './seminiera.js';
import { CONFIG } from './config.js';
import './calcolatore-ui.js';
import { statoScena, CELLE } from './scena.js';
import { volaAlCarrello } from './carrello-fx.js';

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
    volaAlCarrello(b, 1);
    const t = b.innerHTML;
    b.textContent = 'Aggiunta al carrello';
    setTimeout(() => { b.innerHTML = t; }, 1600);
  });
});

// ---------- Scena: la seminiera che diventa giardino ----------
const scena = document.querySelector('[data-scena]');
const animabile = () => document.documentElement.classList.contains('js') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (scena && animabile()) {
  const vassoio = scena.querySelector('[data-scena-vassoio]');
  const foto = scena.querySelector('[data-scena-foto]');
  const testo = scena.querySelector('[data-scena-testo]');
  const head = scena.querySelector('.scena-head');
  const conta = scena.querySelector('[data-scena-n]');
  // Su schermi stretti e alti la seminiera si gira in verticale (7 × 12) per riempire lo schermo.
  const verticale = window.matchMedia('(max-width: 700px)').matches;
  const col = verticale ? 7 : 12;
  vassoio.classList.toggle('is-verticale', verticale);
  vassoio.innerHTML = svgSeminiera({ colonne: col, righe: CELLE / col, piene: 0 });
  const celle = [...vassoio.querySelectorAll('.cella')];
  // Ordine di riempimento: a onde diagonali, come se il verde si allargasse da un angolo.
  const ordine = celle.map((c, i) => ({ c, k: (i % col) + Math.floor(i / col) * 1.4 + ((i * 7) % 5) * 0.3 }))
    .sort((a, b) => a.k - b.k).map((x) => x.c);
  let mostrate = 0, rid = 0;
  const disegna = () => {
    rid = 0;
    const r = scena.getBoundingClientRect();
    const corsa = r.height - window.innerHeight;
    const s = statoScena(corsa > 0 ? -r.top / corsa : 0);
    if (s.piene !== mostrate) {
      ordine.forEach((c, i) => c.classList.toggle('piena', i < s.piene));
      mostrate = s.piene;
      conta.textContent = s.piene;
    }
    vassoio.style.transform = `scale(${s.scalaVassoio})`;
    vassoio.style.opacity = s.opacitaVassoio ** 2;
    foto.style.transform = `scale(${s.scalaFoto})`;
    foto.style.opacity = s.opacitaFoto;
    foto.style.borderRadius = `${(1 - s.opacitaFoto) * 14}px`;
    head.style.opacity = 1 - s.opacitaFoto;
    head.style.visibility = s.opacitaFoto > 0.95 ? 'hidden' : 'visible';
    testo.style.opacity = s.opacitaTesto;
    testo.style.visibility = s.opacitaTesto > 0.05 ? 'visible' : 'hidden';
    if (s.opacitaFoto > 0) { const im = foto.querySelector('img'); if (im.loading === 'lazy') im.loading = 'eager'; }
  };
  const chiedi = () => { if (!rid) rid = requestAnimationFrame(disegna); };
  conta.textContent = '0';
  window.addEventListener('scroll', chiedi, { passive: true });
  window.addEventListener('resize', chiedi);
  disegna();
}

// ---------- Hero: Foto / 3D ----------
const media = document.querySelector('[data-hero-media]');
if (media) {
  const box3d = media.querySelector('[data-hero-3d]');
  const bottoni = [...media.querySelectorAll('[data-vista]')];
  let caricato = null;
  const carica3d = () => caricato ??= (async () => {
    box3d.innerHTML = '<p class="hero-3d-attesa">Preparo il prato in 3D…</p>';
    await import('../vendor/model-viewer.min.js');
    box3d.innerHTML = `<model-viewer src="assets/3d/prato-ulisse.glb" alt="Tappeto 3D di prato Ulisse Dry Revolution, 2 per 2 metri: trascina per girarlo" ar ar-modes="webxr scene-viewer quick-look" ar-placement="floor" ar-scale="auto" camera-controls touch-action="pan-y" shadow-intensity="1" camera-orbit="30deg 62deg 3.9m" exposure="1.1" auto-rotate auto-rotate-delay="600" rotation-per-second="14deg" interaction-prompt="none"><button slot="ar-button" class="btn btn--lg ar-button">Mettilo nel tuo giardino</button></model-viewer>`;
  })().catch(() => {
    box3d.innerHTML = '<p class="hero-3d-attesa">Il 3D non si è caricato. <a href="vivi-il-tuo-prato.html">Apri la pagina del prato in 3D</a></p>';
  });
  const mostra = (vista) => {
    bottoni.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === vista)));
    box3d.hidden = vista !== '3d';
    if (vista === '3d') carica3d();
  };
  bottoni.forEach((b) => b.addEventListener('click', () => mostra(b.dataset.vista)));
  // Il modello si scarica in anticipo, a pagina caricata e con il browser libero, solo con una buona connessione.
  const buona = !navigator.connection || (!navigator.connection.saveData && /4g/.test(navigator.connection.effectiveType || '4g'));
  if (buona) window.addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => {
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = 'assets/3d/prato-ulisse.glb'; document.head.appendChild(l);
  }), { once: true });
}

await pronto;
const ctaTray = document.querySelector('[data-cta-tray]');
if (ctaTray) ctaTray.innerHTML = svgSeminiera({ piene: 52 });
