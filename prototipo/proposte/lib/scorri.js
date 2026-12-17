// Avanzamento 0→1 di una sezione alta con uno stadio fermo (sticky) dentro.
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tratto = (p, a, b) => lim((p - a) / (b - a));
export const liscio = (t) => t * t * (3 - 2 * t);

export function scena(el, disegna) {
  if (!el) return;
  let ultimo = -1, morbido = 0;
  const passo = () => {
    const r = el.getBoundingClientRect();
    const corsa = r.height - innerHeight;
    const p = corsa > 0 ? lim(-r.top / corsa) : lim(1 - r.top / innerHeight);
    morbido += (p - morbido) * 0.14;
    if (Math.abs(morbido - p) < 0.0005) morbido = p;
    if (morbido !== ultimo) { disegna(morbido); ultimo = morbido; }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// Le parti entrano una dopo l'altra quando arrivano sullo schermo.
export function entrate(sel = '[data-entra]') {
  const io = new IntersectionObserver((v) => v.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('dentro'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll(sel).forEach((el) => io.observe(el));
}

// Prova d'acquisto: in queste proposte il carrello è finto, mostra solo la conferma.
export function carrelloFinto() {
  const conta = document.querySelector('[data-conta]');
  let n = 0;
  document.querySelectorAll('[data-compra]').forEach((b) => b.addEventListener('click', () => {
    const q = Number(document.querySelector(b.dataset.compra || 'x')?.value || 1);
    n += q;
    if (conta) conta.textContent = n;
    const t = b.textContent;
    b.textContent = q > 1 ? `${q} seminiere nel carrello` : 'Nel carrello';
    b.disabled = true;
    setTimeout(() => { b.textContent = t; b.disabled = false; }, 1600);
  }));
}

export const seminiereServono = (mq) => Math.max(1, Math.ceil((mq * 20) / 84));
export const prezzoUnitario = (q) => (q >= 10 ? 19.8 : q >= 5 ? 20.9 : 22);
export const euro = (x) => x.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
