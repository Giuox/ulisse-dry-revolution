const ridotto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function reveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (ridotto() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach((e) => io.observe(e));
}

function contatori() {
  document.querySelectorAll('[data-count-to]').forEach((el) => {
    const fine = Number(el.dataset.countTo);
    if (ridotto()) { el.textContent = fine; return; }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1100;
      const passo = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(fine * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    io.observe(el);
  });
}

/** Crossfade lento tra le immagini di [data-crossfade] (firma della direzione). */
function crossfade() {
  document.querySelectorAll('[data-crossfade]').forEach((box) => {
    const imgs = [...box.querySelectorAll('img')];
    if (imgs.length < 2 || ridotto()) return;
    // Le immagini successive partono solo dopo il caricamento della pagina, per non rubare banda alla prima.
    const carica = () => imgs.forEach((im) => {
      if (im.dataset.srcset) { im.srcset = im.dataset.srcset; delete im.dataset.srcset; }
      if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    });
    if (document.readyState === 'complete') carica(); else window.addEventListener('load', carica, { once: true });
    let i = 0, timer;
    const avanti = () => { imgs[i].classList.remove('is-on'); i = (i + 1) % imgs.length; imgs[i].classList.add('is-on'); };
    const start = () => { clearInterval(timer); timer = setInterval(avanti, 6000); };
    document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : start()));
    start();
  });
}

export function avviaMotion() { reveal(); contatori(); crossfade(); }
