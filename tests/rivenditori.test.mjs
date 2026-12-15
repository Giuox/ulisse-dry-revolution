import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RIVENDITORI, validaPiva, filtraPerRegione, verificaOrdineB2B } from '../prototipo/assets/js/rivenditori-data.js';

test('dati di esempio marcati come esempio', () => {
  assert.equal(RIVENDITORI.length, 3);
  assert.ok(RIVENDITORI.every((r) => r.nome.startsWith('Esempio — ')));
});
test('P.IVA: 11 cifre, spazi ammessi', () => {
  assert.equal(validaPiva('12345678901'), true);
  assert.equal(validaPiva(' 123 456 789 01 '), true);
  for (const bad of ['123', '1234567890a', '', '123456789012']) assert.equal(validaPiva(bad), false);
});
test('filtro per regione', () => {
  assert.ok(filtraPerRegione('Sicilia').length >= 1);
  assert.equal(filtraPerRegione('Valle d\'Aosta').length, 0);
  assert.equal(filtraPerRegione('').length, RIVENDITORI.length);
});
test('ordine B2B: minimo 10', () => {
  assert.deepEqual(verificaOrdineB2B(5), { ok: false, errore: 'Ordine minimo 10 seminiere' });
  assert.equal(verificaOrdineB2B(10).ok, true);
  assert.equal(verificaOrdineB2B('abc').ok, false);
});
