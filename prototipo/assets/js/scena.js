// Scena "dal filo d'erba al prato": dato quanto si è scorso (0–1), dice quale fase mostrare.
// Quattro fasi da un quarto ciascuna; tra una e l'altra c'è una breve dissolvenza incrociata.

const lim = (x) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const morbido = (t) => t * t * (3 - 2 * t);

export const FASI = 4;
const MEZZA_DISSOLVENZA = 0.04;

export function faseScena(progresso) {
  const p = lim(progresso);
  const opacita = new Array(FASI).fill(0);
  const fase = Math.min(FASI - 1, Math.floor(p * FASI));
  opacita[fase] = 1;
  // Vicino a un confine tra fasi, la fase precedente sfuma nella successiva.
  for (let k = 1; k < FASI; k++) {
    const confine = k / FASI;
    const t = (p - (confine - MEZZA_DISSOLVENZA)) / (2 * MEZZA_DISSOLVENZA);
    if (t > 0 && t < 1) {
      opacita.fill(0);
      const m = morbido(t);
      opacita[k - 1] = 1 - m;
      opacita[k] = m;
    }
  }
  return { fase, opacita, barra: p };
}
