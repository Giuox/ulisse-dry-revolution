// Vivai Torre Rosada · tema Hello Vivaio
// 1) header trasparente sopra l'apertura e menu del telefono; 2) entrate delle sezioni;
// 3) home a scene: ogni scena è alta, lo stadio resta fermo e lo scorrimento (0→1) guida il movimento.
(() => {
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
  const tocco = matchMedia('(pointer: coarse)');
  const telefono = matchMedia('(max-width: 860px)');
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const tratto = (p, a, b) => lim((p - a) / (b - a), 0, 1);
  const uscita = (t) => 1 - Math.pow(1 - t, 3);
  const cima = () => parseFloat(getComputedStyle(document.body).getPropertyValue('--top')) || 72;

  // ---------- Header e menu ----------
  const testa = document.querySelector('[data-vtr-testa]');
  if (testa) {
    if (testa.classList.contains('vtr-testa--sopra')) {
      const hero = document.querySelector('.vtr-f-hero, .vtr-hero');
      const aggiorna = () => {
        const fine = hero ? hero.getBoundingClientRect().bottom : innerHeight * 0.6;
        testa.classList.toggle('is-piena', fine <= cima() + 4);
      };
      addEventListener('scroll', aggiorna, { passive: true });
      aggiorna();
    }
    const btn = document.querySelector('[data-vtr-menu-btn]');
    btn?.addEventListener('click', () => {
      const aperto = testa.classList.toggle('is-aperta');
      btn.setAttribute('aria-expanded', String(aperto));
      btn.textContent = aperto ? 'Chiudi' : 'Menu';
    });
  }

  // ---------- Entrate ----------
  const entra = document.querySelectorAll('.vtr-entra');
  entra.forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty('--i', i)));
  const oss = new IntersectionObserver((voci) => voci.forEach((v) => {
    if (v.isIntersecting) { v.target.classList.add('is-dentro'); oss.unobserve(v.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  entra.forEach((el) => oss.observe(el));

  // ---------- Scene ----------
  if (!document.querySelector('.vtr-f')) return;

  // le foto delle scene si muovono e si inclinano: il caricamento pigro non le vede, si scaricano subito
  document.querySelectorAll('.vtr-f img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  // le foto a tutto schermo coprono anche uno schermo verticale: serve la versione larga, non quella da telefono
  document.querySelectorAll('.vtr-f-hero-foto img, .vtr-f-apre-foto img').forEach((img) => { img.sizes = '(max-aspect-ratio: 4/3) 134vh, 100vw'; });

  let lenis = null;
  if (!ridotto.matches && !tocco.matches && window.Lenis) {
    lenis = new window.Lenis({ autoRaf: true, lerp: 0.09, anchors: { offset: -cima() } });
  }

  const scene = [];
  const scena = (sel, disegna, misura) => {
    const el = document.querySelector(sel);
    if (el) scene.push({ el, disegna, misura, p: -1, vicina: true });
  };
  const misuraStadio = (r, vh) => { const t = cima(); return lim(-(r.top - t) / Math.max(1, r.height - (vh - t)), 0, 1); };

  let giro = 0, ultimo = 0;
  function passo(ora) {
    giro = 0;
    const dt = ultimo ? Math.min(64, ora - ultimo) : 16;
    ultimo = ora;
    const tau = ridotto.matches || lenis ? 0 : 45;
    const vh = innerHeight;
    let ancora = false;
    for (const s of scene) {
      if (!s.vicina && s.p >= 0) continue;
      const b = (s.misura || misuraStadio)(s.el.getBoundingClientRect(), vh);
      let n = s.p < 0 || !tau ? b : s.p + (b - s.p) * (1 - Math.exp(-dt / tau));
      if (Math.abs(n - b) < 0.0004) n = b;
      if (n !== s.p) { s.p = n; s.disegna(n); }
      if (n !== b) ancora = true;
    }
    if (ancora) chiedi(); else ultimo = 0;
  }
  const chiedi = () => { if (!giro) giro = requestAnimationFrame(passo); };

  function mostra(el, o, dy = 0) {
    el.style.opacity = o.toFixed(3);
    el.style.transform = dy ? `translateY(${dy.toFixed(1)}px)` : '';
    el.style.visibility = o > 0.02 ? 'visible' : 'hidden';
    el.inert = o < 0.5;
  }

  // 1 · Apertura: la foto scende e si avvicina, il testo sale e sparisce
  {
    const foto = document.querySelector('.vtr-f-hero-foto');
    const testo = document.querySelector('.vtr-f-hero-testo');
    if (foto && testo) scena('.vtr-f-hero', (p) => {
      foto.style.transform = `translateY(${(p * 16).toFixed(2)}%) scale(${(1.04 + p * 0.14).toFixed(4)})`;
      testo.style.transform = `translateY(${(-p * 80).toFixed(1)}px)`;
      testo.style.opacity = lim(1 - p * 1.5, 0, 1).toFixed(3);
    }, (r) => lim(-r.top / r.height, 0, 1));
  }

  // 2 · Le nostre piante: la fila gira e ogni carta si inclina in prospettiva
  {
    const carte = [...document.querySelectorAll('.vtr-f-giostra > .vtr-f-carta')];
    let largo = 0;
    if (carte.length) scena('.vtr-f-piante', (p) => {
      if (!largo) largo = carte[0].offsetWidth || 360;
      const pos = tratto(p, 0.03, 0.97) * (carte.length - 1);
      const passoX = largo * (telefono.matches ? 0.8 : 0.72);
      carte.forEach((c, i) => {
        const d = i - pos, a = Math.abs(d);
        c.style.transform = `translateX(${(d * passoX).toFixed(1)}px) translateZ(${(-Math.min(a, 3) * 170).toFixed(1)}px) rotateY(${lim(-d * 32, -62, 62).toFixed(2)}deg)`;
        c.style.opacity = (1 - lim(a - 2.6, 0, 1)).toFixed(3);
        c.style.zIndex = String(100 - Math.round(a * 10));
        c.style.visibility = a > 3.7 ? 'hidden' : 'visible';
      });
    });
    addEventListener('resize', () => { largo = 0; });
  }

  // 3 · Ulisse: i due testi escono di lato, la foto si apre a tutto schermo, poi arriva il prezzo
  {
    const foto = document.querySelector('.vtr-f-apre-foto');
    const lati = [...document.querySelectorAll('.vtr-f-lato')];
    const finale = document.querySelector('.vtr-f-finale');
    if (foto && finale) scena('.vtr-f-apre', (p) => {
      const a = uscita(tratto(p, 0.08, 0.66));
      const [y0, x0] = telefono.matches ? [30, 12] : [18, 34];
      foto.style.clipPath = `inset(${(y0 * (1 - a)).toFixed(2)}% ${(x0 * (1 - a)).toFixed(2)}% round ${(14 * (1 - a)).toFixed(1)}px)`;
      foto.style.setProperty('--velo', (0.5 * tratto(p, 0.6, 0.8)).toFixed(3));
      const l = tratto(p, 0.06, 0.36);
      lati.forEach((el, i) => {
        el.style.opacity = (1 - l).toFixed(3);
        el.style.transform = `translateX(${((i ? 1 : -1) * l * 80).toFixed(1)}px)`;
        el.style.visibility = l < 0.98 ? 'visible' : 'hidden';
      });
      const q = tratto(p, 0.7, 0.88);
      mostra(finale, q, (1 - q) * 30);
    });
  }

  // 5 · Frase: le parole si accendono una alla volta
  {
    const parole = [];
    document.querySelectorAll('.vtr-f-parole .elementor-heading-title').forEach((b) => {
      const testo = b.textContent.trim();
      b.setAttribute('aria-label', testo);
      b.innerHTML = testo.split(/\s+/).map((w) => `<span class="vtr-parola" aria-hidden="true">${w}</span>`).join(' ');
      parole.push(...b.querySelectorAll('.vtr-parola'));
    });
    if (parole.length) scena('.vtr-f-frase', (p) => {
      const accese = tratto(p, 0.06, 0.7) * parole.length;
      parole.forEach((w, k) => { w.style.opacity = (0.16 + 0.84 * lim(accese - k, 0, 1)).toFixed(3); });
    });
  }

  // 6 · Giardini: la pista di foto scorre di lato
  {
    const pista = document.querySelector('.vtr-f-pista');
    if (pista) scena('.vtr-f-giardini', (p) => {
      const corsa = Math.max(0, pista.scrollWidth - innerWidth);
      pista.style.transform = `translateX(${(-corsa * tratto(p, 0.04, 0.96)).toFixed(1)}px)`;
    });
  }

  const vicine = new IntersectionObserver((voci) => voci.forEach((v) => {
    const s = scene.find((x) => x.el === v.target);
    if (s) s.vicina = v.isIntersecting;
  }) || chiedi(), { rootMargin: '60% 0px' });
  scene.forEach((s) => vicine.observe(s.el));
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', () => { scene.forEach((s) => { s.p = -1; }); chiedi(); });
  addEventListener('load', () => { scene.forEach((s) => { s.p = -1; }); chiedi(); });
  chiedi();
})();
