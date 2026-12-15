// Percorso d'acquisto: home -> prodotto -> aggiungi -> conferma. Foto da computer e telefono.
// Uso: node tools/prova-acquisto.mjs [base]  (server attivo).
import { Browser } from 'file:///C:/Users/vernu/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const base = process.argv[2] || 'http://localhost:5173/';
const out = '.taste-skill/acquisto';
const b = await Browser.launch();
try {
  for (const [nome, w, h, mobile] of [['desk', 1440, 900, false], ['tel', 390, 844, true]]) {
    const pg = await b.newPage({ width: w, height: h, mobile });
    await pg.goto(base + 'index.html', { settleMs: 1800 });
    await pg.screenshot({ path: `${out}/${nome}-1-home.jpg` });
    await pg.goto(base + 'prato.html', { settleMs: 1800 });
    await pg.screenshot({ path: `${out}/${nome}-2-prodotto.jpg` });
    await pg.eval(() => document.querySelector('[data-aggiungi-qty]').click());
    await new Promise((r) => setTimeout(r, 1300));
    await pg.screenshot({ path: `${out}/${nome}-3-aggiunto.jpg` });
    console.log(nome, await pg.eval(() => ({ conferma: document.querySelector('.conferma-carrello.is-on')?.textContent, carrello: document.querySelector('[data-cart-count]').textContent })));
    await pg.close();
  }
} finally { await b.close(); }
