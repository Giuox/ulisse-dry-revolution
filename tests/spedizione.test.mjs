import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prossimaPartenza } from '../prototipo/assets/js/spedizione.js';
const at = iso => new Date(iso);

test('mercoledì → lunedì successivo', () => {
  assert.equal(prossimaPartenza(at('2026-12-16T10:00:00+01:00')).etichetta, 'lunedì 21 dicembre');
});
test('venerdì 11:59 → lunedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T11:59:00+01:00')).etichetta, 'lunedì 21 dicembre');
});
test('venerdì 12:00 esatte → martedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T12:00:00+01:00')).etichetta, 'martedì 22 dicembre');
});
test('domenica → martedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-20T09:00:00+01:00')).etichetta, 'martedì 22 dicembre');
});
test('lunedì 12:30 → lunedì successivo', () => {
  assert.equal(prossimaPartenza(at('2026-12-21T12:30:00+01:00')).etichetta, 'lunedì 28 dicembre');
});
test('fuso del PC diverso: stesso istante, stessa risposta', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T11:30:00Z')).etichetta, 'martedì 22 dicembre');
});
test('ora legale: venerdì 11:00 di luglio → lunedì', () => {
  assert.equal(prossimaPartenza(at('2026-07-17T11:00:00+02:00')).etichetta, 'lunedì 20 luglio');
});

test('restituisce la scadenza dell ordine', () => {
  const r = prossimaPartenza(new Date('2026-12-16T09:00:00Z'));  // mercoledì 10:00 Roma
  assert.equal(r.etichetta, 'lunedì 21 dicembre');
  assert.equal(r.scadenza, 'venerdì alle 12:00');
});
