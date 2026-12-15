import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcolaOmografia, applicaOmografia } from '../prototipo/assets/js/omografia.js';
const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `${a} vs ${b}`));
const sq = [[0,0],[1,0],[1,1],[0,1]];

test('identità', () => {
  const h = calcolaOmografia(sq, sq);
  close(applicaOmografia(h, [0.3, 0.7]), [0.3, 0.7]);
});
test('mappa gli angoli del trapezio', () => {
  const dst = [[100,400],[500,400],[420,250],[180,250]];
  const h = calcolaOmografia(sq, dst);
  sq.forEach((p, i) => close(applicaOmografia(h, p), dst[i]));
});
test('inversa riporta al punto di partenza', () => {
  const dst = [[100,400],[500,400],[420,250],[180,250]];
  const hInv = calcolaOmografia(dst, sq);
  sq.forEach((p, i) => close(applicaOmografia(hInv, dst[i]), p));
});
test('quad degenere (3 punti allineati) lancia errore', () => {
  assert.throws(() => calcolaOmografia(sq, [[0,0],[1,0],[2,0],[0,1]]), /degenere/);
});
