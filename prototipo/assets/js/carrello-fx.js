// Effetto "aggiunto al carrello": una seminiera in miniatura vola dal pulsante al carrello nell'header,
// il contatore fa un salto e compare "+N". Con movimento ridotto resta solo l'annuncio e il contatore aggiornato.
import { svgSeminiera } from './seminiera.js';

const ridotto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function annuncia(qta) {
  let el = document.getElementById('annuncio-carrello');
  if (!el) {
    el = document.createElement('p');
    el.id = 'annuncio-carrello';
    el.className = 'visually-hidden';
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = '';
  // Il cambio di testo dopo un tick fa ripetere l'annuncio anche se il messaggio è identico.
  setTimeout(() => { el.textContent = qta === 1 ? 'Aggiunta 1 seminiera al carrello.' : `Aggiunte ${qta} seminiere al carrello.`; }, 50);
}

function saltaContatore(link, qta) {
  if (!link) return;
  link.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(0.96)' }, { transform: 'scale(1)' }],
    { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' }
  );
  const piu = document.createElement('span');
  piu.className = 'cart-piu';
  piu.textContent = `+${qta}`;
  link.appendChild(piu);
  piu.animate(
    [{ opacity: 0, transform: 'translate(-50%, 0)' }, { opacity: 1, transform: 'translate(-50%, 18px)', offset: 0.25 }, { opacity: 0, transform: 'translate(-50%, 34px)' }],
    { duration: 1100, easing: 'ease-out' }
  ).onfinish = () => piu.remove();
}

// Pannello di conferma: dice cosa è successo e porta al carrello con un clic.
let timerConferma;
function mostraConferma(qta) {
  let box = document.getElementById('conferma-carrello');
  if (!box) {
    box = document.createElement('div');
    box.id = 'conferma-carrello';
    box.className = 'conferma-carrello';
    box.innerHTML = '<p class="conferma-testo"></p><a class="btn" href="carrello.html">Vai al carrello</a><button type="button" class="conferma-chiudi">Continua gli acquisti</button>';
    box.querySelector('.conferma-chiudi').addEventListener('click', () => box.classList.remove('is-on'));
    box.addEventListener('mouseenter', () => clearTimeout(timerConferma));
    box.addEventListener('focusin', () => clearTimeout(timerConferma));
    document.body.appendChild(box);
  }
  box.querySelector('.conferma-testo').textContent = qta === 1 ? 'Hai aggiunto 1 seminiera al carrello.' : `Hai aggiunto ${qta} seminiere al carrello.`;
  requestAnimationFrame(() => box.classList.add('is-on'));
  clearTimeout(timerConferma);
  timerConferma = setTimeout(() => box.classList.remove('is-on'), 7000);
}

/** Fa volare una seminiera da `origine` (elemento cliccato) al carrello dell'header. */
export function volaAlCarrello(origine, qta = 1) {
  annuncia(qta);
  mostraConferma(qta);
  const link = document.querySelector('.cart-link');
  if (ridotto() || !origine || !link || !origine.animate) return;

  const a = origine.getBoundingClientRect();
  const b = (link.querySelector('[data-cart-count]') || link).getBoundingClientRect();
  const w = 96, h = 56;
  const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2;
  const x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  const alto = Math.max(16, Math.min(y0, y1) - 120); // arco verso l'alto, sempre dentro lo schermo

  const vola = document.createElement('div');
  vola.className = 'vola-seminiera';
  vola.setAttribute('aria-hidden', 'true');
  vola.style.cssText = `width:${w}px;height:${h}px;left:0;top:0;transform:translate(${x0}px,${y0}px)`;
  vola.innerHTML = svgSeminiera({ piene: 84 });
  document.body.appendChild(vola);

  const anim = vola.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${(x0 + x1) / 2}px, ${alto}px) scale(0.8) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.22) rotate(0deg)`, opacity: 0.6 }
    ],
    { duration: 760, easing: 'cubic-bezier(.45,.05,.35,1)' }
  );
  anim.onfinish = () => { vola.remove(); saltaContatore(link, qta); };
}
