import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creaCarrello } from '../prototipo/assets/js/carrello.js';
const memStorage = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const brokenStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() {} };

test('aggiungi applica scaglione e spedizione', () => {
  const c = creaCarrello({ storage: memStorage() });
  c.aggiungi('UDR-84', 3);
  assert.deepEqual(c.totali(), { subtotale: 66.00, spedizione: 8.50, totale: 74.50, pezzi: 3 });
  c.aggiungi('UDR-84', 7);
  assert.deepEqual(c.totali(), { subtotale: 198.00, spedizione: 0, totale: 198.00, pezzi: 10 });
});
test('persiste tra istanze', () => {
  const s = memStorage();
  creaCarrello({ storage: s }).aggiungi('UDR-84', 2);
  assert.equal(creaCarrello({ storage: s }).totali().pezzi, 2);
});
test('storage bloccato: funziona in memoria', () => {
  const c = creaCarrello({ storage: brokenStorage });
  c.aggiungi('UDR-84', 1);
  assert.equal(c.totali().pezzi, 1);
});
test('storage assente (Node/file://): funziona in memoria', () => {
  const c = creaCarrello({ storage: undefined });
  c.aggiungi('UDR-84', 4);
  assert.equal(c.totali().pezzi, 4);
});
test('imposta 0 rimuove la riga', () => {
  const c = creaCarrello({ storage: memStorage() });
  c.aggiungi('UDR-84', 2); c.imposta('UDR-84', 0);
  assert.equal(c.righe().length, 0);
  assert.equal(c.totali().spedizione, 0);
});
test('canale b2b usa listino rivenditori', () => {
  const c = creaCarrello({ storage: memStorage(), canale: 'b2b' });
  c.aggiungi('UDR-84', 50);
  assert.equal(c.righe()[0].prezzoUnitario, 13.50);
});
test('onChange notifica le modifiche', () => {
  const c = creaCarrello({ storage: memStorage() });
  let n = 0; c.onChange(() => n++);
  c.aggiungi('UDR-84', 1); c.svuota();
  assert.equal(n, 2);
});

test('storage corrotto: dati non validi ignorati senza errori', () => {
  const casi = ['null', '"abc"', '[1,2]', '{"UDR-84":-5}', '{"UDR-84":"abc"}', '{"UDR-84":1e21}', '{"XYZ":3}', '{bad json'];
  for (const raw of casi) {
    const storage = { getItem: () => raw, setItem() {} };
    const c = creaCarrello({ storage, canale: 'b2c' });
    assert.deepEqual(c.righe(), [], raw);
    assert.equal(c.totali().pezzi, 0, raw);
  }
});
test('storage corrotto: quantità stringa numerica non concatena', () => {
  let raw = '{"UDR-84":"3"}';
  const storage = { getItem: () => raw, setItem: (_k, v) => { raw = v; } };
  const c = creaCarrello({ storage, canale: 'b2c' });
  assert.equal(c.totali().pezzi, 3);
  c.aggiungi('UDR-84', 1);
  assert.equal(c.totali().pezzi, 4);
});
