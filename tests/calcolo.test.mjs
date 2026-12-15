import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArea, prezzoPerQuantita, calcolaPrato } from '../prototipo/assets/js/calcolo.js';
import { CONFIG } from '../prototipo/assets/js/config.js';

test('parseArea accetta virgola e spazi', () => {
  assert.equal(parseArea(' 12,5 '), 12.5);
  assert.equal(parseArea('120'), 120);
  for (const bad of ['', '0', '-3', 'abc', null]) assert.equal(parseArea(bad), null);
});
test('prezzoPerQuantita sceglie lo scaglione', () => {
  assert.equal(prezzoPerQuantita(1, CONFIG.scaglioniB2C), 22.00);
  assert.equal(prezzoPerQuantita(5, CONFIG.scaglioniB2C), 20.90);
  assert.equal(prezzoPerQuantita(30, CONFIG.scaglioniB2C), 19.80);
});
test('prato nuovo 120 m² pieno sole', () => {
  const r = calcolaPrato({ area: 120, modo: 'nuovo', sole: 'pieno' });
  assert.equal(r.ok, true);
  assert.equal(r.seminiere, 29);
  assert.equal(r.piantine, 29 * 84);
  assert.equal(r.prezzoUnitario, 19.80);
  assert.equal(r.totale, 574.20);
  assert.deepEqual(r.avvisi, ['irrigazione']);
});
test('rinforzo usa 8 m² a seminiera', () => {
  assert.equal(calcolaPrato({ area: 16, modo: 'rinforzo', sole: 'pieno' }).seminiere, 2);
});
test('ombra: avviso, risultato ok ma segnalato', () => {
  const r = calcolaPrato({ area: 10, modo: 'nuovo', sole: 'ombra' });
  assert.ok(r.avvisi.includes('ombra'));
});
test('area non valida', () => {
  assert.deepEqual(calcolaPrato({ area: '', modo: 'nuovo', sole: 'pieno' }).errore, 'area');
});
test('area enorme suggerisce preventivo', () => {
  assert.ok(calcolaPrato({ area: 2500, modo: 'nuovo', sole: 'pieno' }).avvisi.includes('preventivo'));
});
test('totale arrotondato al centesimo', () => {
  const r = calcolaPrato({ area: 21, modo: 'nuovo', sole: 'pieno' });
  assert.equal(r.totale, 104.50);
});
import { formatEuro } from '../prototipo/assets/js/calcolo.js';
test('formatEuro usa la virgola e il simbolo', () => {
  assert.equal(formatEuro(574.2).replace(/\s/g, ' '), '574,20 €');
  assert.equal(formatEuro(1234.5).replace(/\s/g, ' '), '1234,50 €'.replace('1234', '1.234'));
});

test('parseArea: punto delle migliaia italiano', () => {
  assert.equal(parseArea('1.500'), 1500);
  assert.equal(parseArea('1.234,5'), 1234.5);
  assert.equal(parseArea('12.000'), 12000);
  assert.equal(parseArea('12.5'), 12.5);
  assert.equal(parseArea('12,5'), 12.5);
});
