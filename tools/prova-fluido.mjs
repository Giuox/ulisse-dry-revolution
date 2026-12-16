// Filma la scena della crescita: scorre come una persona (rotella a scatti) e fotografa ogni ~120 ms.
import { Browser } from 'file:///C:/Users/vernu/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const base = process.argv[2] || 'http://localhost:5173/';
const b = await Browser.launch();
try {
  const pg = await b.newPage({ width: 1440, height: 900 });
  await pg.goto(base + 'index.html', { settleMs: 1500 });
  const info = await pg.eval(() => { const s = document.querySelector('[data-crescita]'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight }; });
  await pg.eval((y) => window.scrollTo(0, y), info.top);
  await new Promise((r) => setTimeout(r, 500));
  const corsa = info.h - info.vh, passi = 12;
  for (let k = 0; k <= passi; k++) {
    await pg.eval((y) => window.scrollTo(0, y), Math.round(info.top + corsa * k / passi));
    await new Promise((r) => setTimeout(r, 90));
    await pg.screenshot({ path: `.taste-skill/fluido/f${String(k).padStart(2, '0')}.jpg`, quality: 55 });
  }
} finally { await b.close(); }
