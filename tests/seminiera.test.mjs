import { test } from 'node:test';
import assert from 'node:assert/strict';
import { svgSeminiera } from '../prototipo/assets/js/seminiera.js';

const conta = (s, cls) => (s.match(new RegExp(`class="cella ${cls}"`, 'g')) || []).length;

test('84 celle in griglia 12×7 di default', () => {
  const s = svgSeminiera();
  assert.equal(conta(s, 'piena') + conta(s, 'vuota'), 84);
  assert.match(s, /viewBox="0 0 120 70"/);
});
test('riempie le prime n celle', () => {
  const s = svgSeminiera({ piene: 30 });
  assert.equal(conta(s, 'piena'), 30);
  assert.equal(conta(s, 'vuota'), 54);
});
test('piene oltre il massimo viene limitato', () => {
  assert.equal(conta(svgSeminiera({ piene: 999 }), 'piena'), 84);
});
test('griglia personalizzata', () => {
  const s = svgSeminiera({ colonne: 3, righe: 3, piene: 9 });
  assert.equal(conta(s, 'piena'), 9);
});
test('ha un titolo accessibile', () => {
  assert.match(svgSeminiera({ titolo: 'Seminiera' }), /<title>Seminiera<\/title>/);
});
