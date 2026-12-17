// Calcoli puri delle scene a scorrimento della home (testati in tests/film.test.mjs).
const lim = (x) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** Quanto è avanzata una scena alta `altezza` il cui bordo superiore sta a `top` px dalla finestra alta `vista`. */
export function avanzamento(top, altezza, vista) {
  const corsa = altezza - vista;
  if (corsa <= 0) return top <= 0 ? 1 : 0;
  return lim(-top / corsa);
}

/** Avanzamento locale di p tra a e b. */
export const tratto = (p, a, b) => lim((p - a) / (b - a));

/** Indice del fotogramma per l'avanzamento p su `totale` fotogrammi. */
export const fotogramma = (p, totale) => Math.round(lim(p) * (totale - 1));

/** Ogni file della sequenza contiene 6 fotogrammi: 3 colonne, 2 righe. */
export function tessera(i) {
  const k = i % 6;
  return { gruppo: Math.floor(i / 6), x: k % 3, y: Math.floor(k / 3) };
}

/** L'anteprima tiene un fotogramma ogni 4, in una griglia di 7 colonne. */
export function tesseraAnteprima(i) {
  const k = Math.floor(i / 4);
  return { x: k % 7, y: Math.floor(k / 7) };
}

const uscita = (t) => 1 - Math.pow(1 - t, 3);
/** Numero che sale fino a `valore` con l'avanzamento p. */
export const contatore = (p, valore) => Math.round(valore * uscita(lim(p)));
