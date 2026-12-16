// Fotografa la home: prima schermata e la scena della crescita a ogni fase. Uso: node tools/prova-crescita.mjs [base]
import { Browser } from 'file:///C:/Users/vernu/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const base = process.argv[2] || 'http://localhost:5173/';
const out = '.taste-skill/crescita';
const b = await Browser.launch();
try {
  for (const [nome, w, h, mobile] of [['desk', 1440, 900, false], ['tel', 390, 844, true]]) {
    const pg = await b.newPage({ width: w, height: h, mobile });
    await pg.goto(base + 'index.html', { settleMs: 2000 });
    await pg.screenshot({ path: `${out}/${nome}-0-hero.jpg` });
    const info = await pg.eval(() => { const s = document.querySelector('[data-crescita]'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight }; });
    for (const p of [0.1, 0.25, 0.4, 0.62, 0.9]) {
      await pg.eval((y) => window.scrollTo(0, y), Math.round(info.top + p * (info.h - info.vh)));
      await new Promise((r) => setTimeout(r, 600));
      await pg.screenshot({ path: `${out}/${nome}-${Math.round(p * 100)}.jpg` });
    }
    await pg.close();
  }
  const rm = await b.newPage({ width: 1440, height: 900, reducedMotion: true });
  await rm.goto(base + 'index.html', { settleMs: 1500 });
  console.log('ridotto, altezza crescita:', await rm.eval(() => document.querySelector('[data-crescita]').offsetHeight));
} finally { await b.close(); }
