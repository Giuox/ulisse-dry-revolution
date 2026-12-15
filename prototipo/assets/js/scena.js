// Scena "dalla seminiera al giardino": dato quanto si è scorso (0–1), dice cosa mostrare.
// Fase 1 (0–0,45): gli 84 alveoli si riempiono. Fase 2 (0,45–0,8): la seminiera si allarga e
// sparisce mentre la foto del giardino cresce fino a tutto schermo. Fase 3 (0,8–1): resta la foto con il testo.

const lim = (x) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const tratto = (p, a, b) => lim((p - a) / (b - a));
const morbido = (t) => t * t * (3 - 2 * t); // ease in-out

export const CELLE = 84;

export function statoScena(progresso) {
  const p = lim(progresso);
  const riempi = tratto(p, 0, 0.45);
  const apri = morbido(tratto(p, 0.45, 0.8));
  const testo = morbido(tratto(p, 0.8, 0.95));
  return {
    piene: Math.round(CELLE * riempi),
    scalaVassoio: 1 + apri * 1.6,
    opacitaVassoio: 1 - apri,
    scalaFoto: 0.4 + apri * 0.6,
    opacitaFoto: apri,
    opacitaTesto: testo
  };
}
