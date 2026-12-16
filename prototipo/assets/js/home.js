import { carrello, pronto } from './layout.js';
import { svgSeminiera } from './seminiera.js';
import { CONFIG } from './config.js';
import './calcolatore-ui.js';
import { faseScena, insegui } from './scena.js';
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

// ---------- Crescita: dal filo d'erba al prato, in quattro fasi ----------
// L'animazione insegue lo scorrimento con un leggero ritardo (niente scatti) e niente resta mai fermo:
// dentro ogni fase l'immagine sale, ruota e cresce piano; nei passaggi si trasforma nella successiva;
// alla fine la foto del giardino si apre da vicino.
const crescita = document.querySelector('[data-crescita]');
const ridotto = window.matchMedia('(prefers-reduced-motion: reduce)');
if (crescita) {
  const fasi = [...crescita.querySelectorAll('[data-cfase]')].map((f) => ({
    f, img: f.querySelector('.cfase-img'), pic: f.querySelector('.cfase-img img'), testo: f.querySelector('.cfase-testo')
  }));
  const barra = crescita.querySelector('[data-crescita-barra]');
  const etichette = [...crescita.querySelectorAll('.crescita-barra li')];
  const telefono = window.matchMedia('(max-width: 860px), (pointer: coarse)');
  let attuale = null, bersaglio = 0, ultimo = 0, rid = 0;
  const leggi = () => {
    const r = crescita.getBoundingClientRect();
    const corsa = r.height - window.innerHeight;
    return corsa > 0 ? Math.min(1, Math.max(0, -r.top / corsa)) : 0;
  };
  const disegna = (p) => {
    const s = faseScena(p);
    if (ridotto.matches) s.opacita = s.opacita.map((_, i) => (i === s.fase ? 1 : 0));
    fasi.forEach(({ f, img, pic, testo }, i) => {
      const o = s.opacita[i];
      const l = s.posizione - i - 0.5; // -0,5 all'ingresso, 0 al centro, +0,5 all'uscita (oltre nei passaggi)
      const vivo = o > 0.001;
      f.classList.toggle('is-on', vivo);
      f.toggleAttribute('inert', o < 0.5);
      if (!vivo) { img.style.opacity = 0; testo.style.opacity = 0; testo.style.visibility = 'hidden'; return; }
      if (pic.loading === 'lazy') pic.loading = 'eager';
      img.style.opacity = o;
      if (ridotto.matches) { img.style.transform = pic.style.transform = testo.style.transform = ''; testo.style.opacity = 1; testo.style.visibility = 'visible'; return; }
      if (i < fasi.length - 1) {
        // La pianta cresce e ruota piano mentre si scorre; uscendo si ingrandisce come se diventasse la successiva.
        const sc = 0.9 + (l + 0.5) * 0.12 + Math.max(0, l - 0.5) * (telefono.matches ? 0 : 0.5);
        img.style.transform = `translateY(${(-l * 4).toFixed(2)}%) scale(${sc.toFixed(4)})`;
        pic.style.transform = `rotate(${(l * 5).toFixed(2)}deg)`;
      } else {
        // Il giardino: la foto si apre da vicino fino all'inquadratura intera.
        const apri = Math.min(1, Math.max(0, (l + 0.6) / 0.9));
        img.style.transform = `scale(${(0.9 + apri * 0.1).toFixed(4)})`;
        pic.style.transform = `scale(${(1.6 - apri * 0.6).toFixed(4)})`;
      }
      const ot = Math.max(0, (o - 0.5) * 2);
      testo.style.opacity = ot;
      testo.style.visibility = ot > 0.3 ? 'visible' : 'hidden';
      testo.style.transform = `translateY(${(l * -18).toFixed(1)}px)`;
    });
    barra.style.transform = `scaleX(${s.barra.toFixed(4)})`;
    etichette.forEach((e, i) => e.classList.toggle('is-on', i <= s.fase));
  };
  const tick = (ora) => {
    rid = 0;
    bersaglio = leggi();
    const dt = ultimo ? Math.min(80, ora - ultimo) : 16;
    ultimo = ora;
    attuale = attuale === null ? bersaglio : insegui(attuale, bersaglio, dt, ridotto.matches ? 0 : telefono.matches ? 40 : 70);
    disegna(attuale);
    if (attuale !== bersaglio) rid = requestAnimationFrame(tick); else ultimo = 0;
  };
  const sveglia = () => { if (!rid) rid = requestAnimationFrame(tick); };
  window.addEventListener('scroll', sveglia, { passive: true });
  window.addEventListener('resize', sveglia);
  window.addEventListener('touchmove', sveglia, { passive: true });
  sveglia();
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
