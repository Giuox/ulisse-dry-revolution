import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statoScena } from '../prototipo/assets/js/scena.js';

test('inizio: seminiera vuota, foto invisibile', () => {
  const s = statoScena(0);
  assert.equal(s.piene, 0);
  assert.equal(s.opacitaFoto, 0);
  assert.equal(s.scalaVassoio, 1);
  assert.equal(s.opacitaVassoio, 1);
});
test('a metà della prima fase la seminiera è piena a metà', () => {
  assert.equal(statoScena(0.225).piene, 42);
});
test('fine prima fase: 84 alveoli pieni, la foto non è ancora partita', () => {
  const s = statoScena(0.45);
  assert.equal(s.piene, 84);
  assert.equal(s.opacitaFoto, 0);
});
test('fine: foto a tutto schermo, seminiera sparita, testo visibile', () => {
  const s = statoScena(1);
  assert.equal(s.piene, 84);
  assert.equal(s.scalaFoto, 1);
  assert.equal(s.opacitaFoto, 1);
  assert.equal(s.opacitaVassoio, 0);
  assert.equal(s.opacitaTesto, 1);
});
test('valori fuori intervallo vengono limitati', () => {
  assert.deepEqual(statoScena(-1), statoScena(0));
  assert.deepEqual(statoScena(2), statoScena(1));
  assert.deepEqual(statoScena(NaN), statoScena(0));
});
test('gli alveoli pieni non diminuiscono mai scorrendo in avanti', () => {
  let prima = -1;
  for (let p = 0; p <= 1; p += 0.01) {
    const n = statoScena(p).piene;
    assert.ok(n >= prima, `p=${p}`); prima = n;
  }
});
