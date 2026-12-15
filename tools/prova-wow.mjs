// Fotografa la scena della home a vari punti dello scroll, il 3D nella hero e l'effetto carrello.
// Uso: node tools/prova-wow.mjs [base]  (server attivo).
import { Browser } from 'file:///C:/Users/vernu/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const base = process.argv[2] || 'http://localhost:5173/';
const out = '.taste-skill/wow';
const b = await Browser.launch();
try {
  for (const [nome, w, h, mobile] of [['desk', 1440, 900, false], ['tel', 390, 844, true]]) {
    const pg = await b.newPage({ width: w, height: h, mobile });
    await pg.goto(base + 'index.html', { settleMs: 2000 });
    const info = await pg.eval(() => { const s = document.querySelector('[data-scena]'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight }; });
    for (const p of [0, 0.2, 0.45, 0.62, 0.9]) {
      await pg.eval((y) => window.scrollTo(0, y), Math.round(info.top + p * (info.h - info.vh)));
      await new Promise((r) => setTimeout(r, 450));
      await pg.screenshot({ path: `${out}/${nome}-scena-${String(p * 100).padStart(2, '0')}.jpg` });
    }
    // 3D
    await pg.eval(() => window.scrollTo(0, 0));
    await pg.eval(() => document.querySelector('[data-vista="3d"]').click());
    await new Promise((r) => setTimeout(r, 6000));
    const stato3d = await pg.eval(() => { const m = document.querySelector('[data-hero-3d] model-viewer'); return m ? { caricato: m.loaded, src: m.src } : document.querySelector('[data-hero-3d]').textContent; });
    console.log(nome, '3D:', JSON.stringify(stato3d));
    await pg.screenshot({ path: `${out}/${nome}-hero-3d.jpg` });
    // carrello: clic su "Aggiungi una seminiera" e foto a metà volo
    const prima = await pg.eval(() => document.querySelector('[data-cart-count]').textContent);
    await pg.eval(() => { const b = document.querySelector('[data-aggiungi-uno]'); b.scrollIntoView({ block: 'center' }); });
    await new Promise((r) => setTimeout(r, 400));
    await pg.eval(() => document.querySelector('[data-aggiungi-uno]').click());
    await new Promise((r) => setTimeout(r, 330));
    await pg.screenshot({ path: `${out}/${nome}-carrello-volo.jpg` });
    await new Promise((r) => setTimeout(r, 650));
    await pg.screenshot({ path: `${out}/${nome}-carrello-arrivo.jpg` });
    const dopo = await pg.eval(() => ({ n: document.querySelector('[data-cart-count]').textContent, annuncio: document.getElementById('annuncio-carrello')?.textContent, volanti: document.querySelectorAll('.vola-seminiera').length }));
    console.log(nome, 'carrello:', prima, '->', JSON.stringify(dopo));
    await pg.close();
  }
  // movimento ridotto: scena ferma
  const rm = await b.newPage({ width: 1440, height: 900, reducedMotion: true });
  await rm.goto(base + 'index.html', { settleMs: 1500 });
  await rm.eval(() => document.querySelector('[data-scena]').scrollIntoView());
  await new Promise((r) => setTimeout(r, 300));
  await rm.screenshot({ path: `${out}/ridotto-scena.jpg` });
  console.log('ridotto altezza scena:', await rm.eval(() => document.querySelector('[data-scena]').offsetHeight));
} finally { await b.close(); }
