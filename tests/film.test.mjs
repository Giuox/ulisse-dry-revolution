import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanzamento, tratto, fotogramma, tessera, tesseraAnteprima, contatore } from '../prototipo/assets/js/film-calcoli.js';

test('avanzamento: 0 quando la scena entra, 1 quando finisce, limitato', () => {
  assert.equal(avanzamento(0, 3000, 1000), 0);
  assert.equal(avanzamento(-1000, 3000, 1000), 0.5);
  assert.equal(avanzamento(-2000, 3000, 1000), 1);
  assert.equal(avanzamento(500, 3000, 1000), 0);
  assert.equal(avanzamento(-9000, 3000, 1000), 1);
  assert.equal(avanzamento(-10, 800, 1000), 1, 'scena più bassa della finestra: subito finita');
});

test('tratto: avanzamento locale tra due punti', () => {
  assert.equal(tratto(0.25, 0.2, 0.3), 0.5);
  assert.equal(tratto(0.1, 0.2, 0.3), 0);
  assert.equal(tratto(0.9, 0.2, 0.3), 1);
});

test('fotogramma: da 0 a totale-1', () => {
  assert.equal(fotogramma(0, 168), 0);
  assert.equal(fotogramma(1, 168), 167);
  assert.equal(fotogramma(0.5, 168), 84);
  assert.equal(fotogramma(NaN, 168), 0);
});

test('tessera: 6 fotogrammi per file, 3 colonne e 2 righe', () => {
  assert.deepEqual(tessera(0), { gruppo: 0, x: 0, y: 0 });
  assert.deepEqual(tessera(4), { gruppo: 0, x: 1, y: 1 });
  assert.deepEqual(tessera(7), { gruppo: 1, x: 1, y: 0 });
  assert.deepEqual(tessera(167), { gruppo: 27, x: 2, y: 1 });
});

test('tesseraAnteprima: un fotogramma ogni 4, griglia 7 colonne', () => {
  assert.deepEqual(tesseraAnteprima(0), { x: 0, y: 0 });
  assert.deepEqual(tesseraAnteprima(31), { x: 0, y: 1 });
  assert.deepEqual(tesseraAnteprima(167), { x: 6, y: 5 });
});

test('contatore: sale fino al valore, intero', () => {
  assert.equal(contatore(0, 84), 0);
  assert.equal(contatore(1, 84), 84);
  const m = contatore(0.5, 84);
  assert.ok(m > 42 && m < 84 && Number.isInteger(m));
});
