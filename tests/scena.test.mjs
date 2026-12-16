import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faseScena, FASI } from '../prototipo/assets/js/scena.js';

const somma = (a) => a.reduce((x, y) => x + y, 0);

test('quattro fasi', () => { assert.equal(FASI, 4); });
test('inizio: prima fase piena, le altre spente', () => {
  const s = faseScena(0);
  assert.equal(s.fase, 0);
  assert.deepEqual(s.opacita, [1, 0, 0, 0]);
  assert.equal(s.barra, 0);
});
test('fine: ultima fase, barra piena', () => {
  const s = faseScena(1);
  assert.equal(s.fase, 3);
  assert.deepEqual(s.opacita, [0, 0, 0, 1]);
  assert.equal(s.barra, 1);
});
test('al centro di ogni fase si vede solo quella', () => {
  [0.125, 0.375, 0.625, 0.875].forEach((p, i) => {
    const s = faseScena(p);
    assert.equal(s.fase, i, `p=${p}`);
    assert.equal(s.opacita[i], 1, `p=${p}`);
    assert.equal(somma(s.opacita), 1, `p=${p}`);
  });
});
test('nei passaggi le opacità sommano a 1 (dissolvenza incrociata)', () => {
  for (let p = 0; p <= 1; p += 0.01) assert.ok(Math.abs(somma(faseScena(p).opacita) - 1) < 1e-9, `p=${p}`);
});
test('la barra cresce sempre e la fase non torna indietro', () => {
  let b = -1, f = -1;
  for (let p = 0; p <= 1; p += 0.01) {
    const s = faseScena(p);
    assert.ok(s.barra >= b && s.fase >= f, `p=${p}`); b = s.barra; f = s.fase;
  }
});
test('valori fuori intervallo vengono limitati', () => {
  assert.deepEqual(faseScena(-1), faseScena(0));
  assert.deepEqual(faseScena(3), faseScena(1));
  assert.deepEqual(faseScena(NaN), faseScena(0));
});
test('posizione continua: 0 all\'inizio, 4 alla fine, 2 a metà', () => {
  assert.equal(faseScena(0).posizione, 0);
  assert.equal(faseScena(0.5).posizione, 2);
  assert.equal(faseScena(1).posizione, 4);
});
test('inseguimento morbido: si avvicina al bersaglio senza superarlo', async () => {
  const { insegui } = await import('../prototipo/assets/js/scena.js');
  let v = 0;
  for (let i = 0; i < 5; i++) { const n = insegui(v, 1, 16, 60); assert.ok(n > v && n < 1); v = n; }
  assert.equal(insegui(0.99999, 1, 16, 60), 1);
  assert.equal(insegui(0.3, 1, 16, 0), 1);
});
