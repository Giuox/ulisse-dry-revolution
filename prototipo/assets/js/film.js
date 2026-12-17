// Home in stile film: ogni scena è una sezione alta con uno stadio fermo; l'avanzamento dello
// scorrimento (0→1) guida ciò che succede sullo stadio. Calcoli in film-calcoli.js.
import { avanzamento, tratto, fotogramma, tessera, tesseraAnteprima, contatore } from './film-calcoli.js';
import { insegui } from './scena.js';

const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
const tocco = matchMedia('(pointer: coarse)');
const telefono = matchMedia('(max-width: 860px)');
const uscita = (t) => 1 - Math.pow(1 - t, 3);
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const testata = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--testata')) || 72;

// Scorrimento morbido con rotella e trackpad (sui telefoni resta quello nativo). Niente con movimento ridotto.
// La libreria si scarica solo dove serve (mai sui telefoni).
let lenis = null;
if (!ridotto.matches && !tocco.matches) {
  const sc = document.createElement('script');
  sc.src = 'assets/vendor/lenis.min.js';
  sc.onload = () => { lenis = new window.Lenis({ autoRaf: true, lerp: 0.09, anchors: { offset: -testata() } }); };
  document.head.appendChild(sc);
}

// ---------- Il motore ----------
const scene = [];
function scena(selettore, disegna, misura) {
  const el = document.querySelector(selettore);
  if (!el) return null;
  const s = { el, disegna, misura, p: -1, vicina: true, attiva: null };
  scene.push(s);
  return s;
}
const misuraStadio = (r, vh) => { const t = testata(); return avanzamento(r.top - t, r.height, vh - t); };

let giro = 0, ultimo = 0;
function passo(ora) {
  giro = 0;
  const dt = ultimo ? Math.min(64, ora - ultimo) : 16;
  ultimo = ora;
  // Con Lenis lo scorrimento è già morbido; col dito si ammorbidisce qui; con movimento ridotto si segue esatto.
  const tau = ridotto.matches || lenis ? 0 : 45;
  const vh = innerHeight;
  let ancora = false;
  for (const s of scene) {
    if (!s.vicina && s.p >= 0) continue;
    const bersaglio = (s.misura || misuraStadio)(s.el.getBoundingClientRect(), vh);
    const n = s.p < 0 ? bersaglio : insegui(s.p, bersaglio, dt, tau);
    if (n !== s.p) { s.p = n; s.disegna(n); }
    if (n !== bersaglio) ancora = true;
  }
  if (ancora) chiedi(); else ultimo = 0;
}
const chiedi = () => { if (!giro) giro = requestAnimationFrame(passo); };
addEventListener('scroll', chiedi, { passive: true });
addEventListener('resize', () => { for (const s of scene) s.p = -1; chiedi(); });

const vicine = new IntersectionObserver((voci) => {
  for (const v of voci) {
    const s = scene.find((x) => x.el === v.target);
    if (!s) continue;
    s.vicina = v.isIntersecting;
    s.attiva?.(v.isIntersecting);
  }
  // Le foto delle scene si scaricano a pagina caricata, per lasciare la banda all'apertura.
const svegliaFoto = () => document.querySelectorAll('[data-film] img[data-src]').forEach((img) => {
  if (img.dataset.srcset) img.srcset = img.dataset.srcset;
  img.src = img.dataset.src;
  delete img.dataset.src; delete img.dataset.srcset;
});
if (document.readyState === 'complete') svegliaFoto(); else addEventListener('load', svegliaFoto, { once: true });

chiedi();
}, { rootMargin: '60% 0px' });

// Testo che compare: opacità, spostamento, e fuori dal tab quando è quasi invisibile.
function mostra(el, o, dy = 0) {
  el.style.opacity = o.toFixed(3);
  el.style.transform = dy ? `translateY(${dy.toFixed(1)}px)` : '';
  el.style.visibility = o > 0.02 ? 'visible' : 'hidden';
  el.inert = o < 0.5;
}
// Finestra di un capitolo tra a e b, con dissolvenza f ai bordi (il primo non entra, l'ultimo non esce).
function finestra(p, a, b, f = 0.05) {
  const dentro = a <= 0 ? 1 : tratto(p, a, a + f);
  const fuori = b >= 1 ? 1 : 1 - tratto(p, b - f, b);
  return { o: Math.min(dentro, fuori), dy: (1 - dentro) * 32 - (1 - fuori) * 32 };
}

// ---------- 1 · Apertura ----------
{
  const media = document.querySelector('[data-f-media]');
  const copia = document.querySelector('[data-f-copy]');
  scena('.f-hero', (p) => {
    media.style.transform = `translateY(${(p * 16).toFixed(2)}%) scale(${(1.04 + p * 0.14).toFixed(4)})`;
    copia.style.transform = `translateY(${(-p * 80).toFixed(1)}px)`;
    copia.style.opacity = lim(1 - p * 1.5, 0, 1).toFixed(3);
    // la testata resta trasparente finché si vede l'apertura, poi diventa bianca
    document.querySelector('.site-header--sopra')?.classList.toggle('is-solida', p > 1 - testata() / innerHeight - 0.02);
  }, (r) => lim(-r.top / r.height, 0, 1));
}

// ---------- 2 · Crescita: sequenza di 168 fotogrammi ----------
function sequenza(canvas) {
  const piccolo = innerWidth <= 860 || navigator.connection?.saveData;
  const T = piccolo ? 576 : 864;
  canvas.width = canvas.height = T;
  const ctx = canvas.getContext('2d');
  const base = 'assets/img/film/crescita/';
  const file = new Map(), immagini = new Map(), inCorso = new Set(), falliti = new Set();
  let anteprima = null, chiestaAnteprima = false, attuale = 0, gruppo = 0, verso = 1, disegnato = null, attivo = false;
  let voluti = [], coda = [];
  const scarica = async (nome) => { const r = await fetch(base + nome); if (!r.ok) throw new Error(nome); return r.blob(); };
  async function decodifica(b) {
    if (window.createImageBitmap) { try { return await createImageBitmap(b); } catch { /* Safari e WebP */ } }
    const img = new Image(); img.src = URL.createObjectURL(b);
    try { await img.decode(); return img; } finally { URL.revokeObjectURL(img.src); }
  }
  function dipingi() {
    if (!attivo) return;
    const t = tessera(attuale);
    const hd = immagini.get(t.gruppo);
    let chiave, sorgente, lato, sx, sy;
    if (hd) { chiave = attuale; sorgente = hd; lato = T; sx = t.x * T; sy = t.y * T; }
    else if (anteprima) { const a = tesseraAnteprima(attuale); chiave = `a${a.x}.${a.y}`; sorgente = anteprima; lato = 288; sx = a.x * 288; sy = a.y * 288; }
    else return;
    if (chiave === disegnato) return;
    ctx.drawImage(sorgente, sx, sy, lato, lato, 0, 0, T, T);
    disegnato = chiave;
  }
  async function prepara(i) {
    inCorso.add(i);
    try {
      if (!file.has(i)) file.set(i, await scarica(`${piccolo ? 's' : 'l'}${String(i).padStart(2, '0')}.webp`)); // nome file, taste-skill-ignore
      if (voluti.includes(i) && !immagini.has(i)) {
        const im = await decodifica(file.get(i));
        if (voluti.includes(i)) { immagini.set(i, im); if (i === gruppo) dipingi(); } else im.close?.();
      }
    } catch { falliti.add(i); } finally { inCorso.delete(i); pompa(); }
  }
  function pompa() {
    if (!attivo) return;
    for (const i of coda) {
      if (inCorso.size >= 3) break;
      if (inCorso.has(i) || falliti.has(i) || immagini.has(i)) continue;
      if (voluti.includes(i) || !file.has(i)) prepara(i);
    }
  }
  function piano() {
    coda = [0, 1, -1, 2, 3, 4, 5, 6, 7, 8].map((d) => gruppo + d * verso).filter((i) => i >= 0 && i < 28);
    voluti = coda.slice(0, piccolo ? 3 : 4);
    for (const [i, im] of immagini) if (!voluti.includes(i)) { im.close?.(); immagini.delete(i); }
    pompa();
  }
  return {
    attiva(on) {
      if (attivo === on) return;
      attivo = on;
      if (!on) { voluti = []; for (const im of immagini.values()) im.close?.(); immagini.clear(); disegnato = null; return; }
      if (!chiestaAnteprima) {
        chiestaAnteprima = true;
        scarica('anteprima.webp').then(decodifica).then((im) => { anteprima = im; dipingi(); }).catch(() => { chiestaAnteprima = false; });
      }
      piano(); dipingi();
    },
    mostra(i) {
      attuale = i;
      const g = tessera(i).gruppo;
      if (g !== gruppo) { verso = Math.sign(g - gruppo); gruppo = g; if (attivo) piano(); }
      dipingi();
    },
  };
}
{
  const pianta = document.querySelector('[data-f-pianta]');
  const giardino = document.querySelector('[data-f-giardino]');
  const capitoli = [...document.querySelectorAll('[data-f-capitolo]')];
  const barra = document.querySelector('[data-f-barra]');
  const film = pianta && sequenza(pianta.querySelector('canvas'));
  const intro = document.querySelector('[data-f-intro]');
  const lati = intro ? [...intro.children] : [];
  const tempi = [[0.09, 0.24], [0.24, 0.47], [0.47, 0.72], [0.86, 1]];
  const s = film && scena('.f-crescita', (p) => {
    const g = tratto(p, 0, 0.74);
    film.mostra(fotogramma(g, 168));
    // la pianta cresce piano, poi la telecamera ci entra dentro e lascia il posto al giardino
    const z = tratto(p, 0.72, 0.88);
    pianta.style.transform = `scale(${((0.9 + 0.12 * g) * (1 + 2.4 * z * z)).toFixed(4)})`;
    pianta.style.opacity = (1 - tratto(p, 0.78, 0.88)).toFixed(3);
    const v = tratto(p, 0.74, 0.9);
    giardino.style.opacity = v.toFixed(3);
    giardino.style.transform = `scale(${(1 + 0.5 * (1 - uscita(v))).toFixed(4)})`;
    capitoli.forEach((c, i) => { const f = finestra(p, ...tempi[i]); mostra(c, f.o, f.dy); });
    barra.style.transform = `scaleX(${p.toFixed(4)})`;
    // apertura della scena: la piantina tra «Il prato» e «che beve poco», poi le scritte escono ai lati
    if (intro) {
      const x = tratto(p, 0.03, 0.11);
      intro.style.opacity = (1 - x).toFixed(3);
      intro.style.visibility = x < 1 ? 'visible' : 'hidden';
      lati.forEach((el, i) => { el.style.transform = telefono.matches ? `translateY(${((i ? 1 : -1) * x * 60).toFixed(1)}px)` : `translateX(${((i ? 1 : -1) * x * 140).toFixed(1)}px)`; });
    }
  });
  // I fotogrammi partono solo a pagina caricata, per non rubare banda alla foto d'apertura.
  const caricata = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  if (s) { s.attiva = (on) => caricata.then(() => film.attiva(on && s.vicina)); vicine.observe(s.el); }
}

// ---------- 3 · Vivaio: la telecamera si allontana, i numeri salgono ----------
{
  const zoom = document.querySelector('[data-f-zoom]');
  const numeri = [...document.querySelectorAll('[data-f-numero]')].map((el) => {
    const span = el.querySelector('[data-conta]');
    return { el, span, valore: Number(span.dataset.conta) };
  });
  const s = scena('.f-vivaio', (p) => {
    zoom.style.transform = `scale(${(2.2 - 1.2 * uscita(tratto(p, 0, 0.8))).toFixed(4)})`;
    numeri.forEach((n, k) => {
      const q = tratto(p, 0.1 + k * 0.12, 0.3 + k * 0.12);
      mostra(n.el, q, (1 - q) * 28);
      n.el.inert = false;
      n.span.textContent = String(contatore(q, n.valore));
    });
  });
  if (s) vicine.observe(s.el);
}

// ---------- 4 · Giardini: la fila scorre e ogni foto si inclina ----------
{
  const foto = [...document.querySelectorAll('[data-f-giostra] figure')];
  let largo = 0;
  const s = scena('.f-giardini', (p) => {
    if (!largo) largo = foto[0].offsetWidth || 400;
    const pos = tratto(p, 0.04, 0.96) * (foto.length - 1);
    const passoX = largo * (telefono.matches ? 0.78 : 0.66);
    foto.forEach((f, i) => {
      const d = i - pos, a = Math.abs(d);
      const ry = lim(-d * 34, -64, 64);
      f.style.transform = `translateX(${(d * passoX).toFixed(1)}px) translateZ(${(-Math.min(a, 3) * 170).toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      f.style.opacity = (1 - lim(a - 2.4, 0, 1)).toFixed(3);
      f.style.zIndex = String(100 - Math.round(a * 10));
    });
  });
  if (s) { vicine.observe(s.el); addEventListener('resize', () => { largo = 0; }); }
}

// ---------- 5 · Frase: le parole si accendono ----------
{
  const blocchi = [...document.querySelectorAll('[data-f-parole]')];
  const parole = [];
  for (const b of blocchi) {
    const testo = b.textContent.trim().split(/\s+/);
    b.setAttribute('aria-label', b.textContent.trim());
    b.innerHTML = testo.map((w) => `<span class="f-parola" aria-hidden="true">${w}</span>`).join(' ');
    parole.push(...b.querySelectorAll('.f-parola'));
  }
  const s = scena('.f-frase', (p) => {
    const accese = tratto(p, 0.08, 0.78) * parole.length;
    parole.forEach((w, k) => { w.style.opacity = (0.16 + 0.84 * lim(accese - k, 0, 1)).toFixed(3); });
  });
  if (s) vicine.observe(s.el);
}

// ---------- 6 · La foto si apre ----------
{
  const foto = document.querySelector('[data-f-apre]');
  const lati = [...document.querySelectorAll('[data-f-lato]')];
  const finale = document.querySelector('[data-f-finale]');
  const s = scena('.f-apre', (p) => {
    const a = uscita(tratto(p, 0.08, 0.66));
    const [y0, x0] = telefono.matches ? [30, 12] : [18, 33];
    foto.style.clipPath = `inset(${(y0 * (1 - a)).toFixed(2)}% ${(x0 * (1 - a)).toFixed(2)}% round ${(14 * (1 - a)).toFixed(1)}px)`;
    foto.style.setProperty('--velo', (0.45 * tratto(p, 0.6, 0.8)).toFixed(3));
    const l = tratto(p, 0.06, 0.36);
    lati.forEach((el, i) => {
      el.style.opacity = (1 - l).toFixed(3);
      el.style.transform = `translateX(${((i ? 1 : -1) * l * 80).toFixed(1)}px)`;
      el.style.visibility = l < 0.98 ? 'visible' : 'hidden';
    });
    const q = tratto(p, 0.7, 0.88);
    mostra(finale, q, (1 - q) * 30);
  });
  if (s) vicine.observe(s.el);
}

// Le foto delle scene si scaricano a pagina caricata, per lasciare la banda all'apertura.
const svegliaFoto = () => document.querySelectorAll('[data-film] img[data-src]').forEach((img) => {
  if (img.dataset.srcset) img.srcset = img.dataset.srcset;
  img.src = img.dataset.src;
  delete img.dataset.src; delete img.dataset.srcset;
});
if (document.readyState === 'complete') svegliaFoto(); else addEventListener('load', svegliaFoto, { once: true });

chiedi();
