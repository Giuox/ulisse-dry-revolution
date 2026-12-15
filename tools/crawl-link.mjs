// Visita ogni pagina del prototipo, controlla i link interni (200) e gli errori in console.
// Uso: node tools/crawl-link.mjs [base]   (richiede il server: npm run serve)
import { readdirSync, readFileSync } from 'node:fs';
const base = process.argv[2] || 'http://localhost:5173/';
const pagine = readdirSync('prototipo').filter((f) => f.endsWith('.html') && !f.startsWith('_'));
const partial = ['partials/header.html', 'partials/footer.html'].map((p) => readFileSync('prototipo/' + p, 'utf8')).join('\n');
const visti = new Map(); let errori = 0;
const ignora = (process.env.IGNORA || '').split(',').filter(Boolean);
for (const p of pagine) {
  const html = readFileSync('prototipo/' + p, 'utf8') + partial;
  for (const m of html.matchAll(/href="([^"#:]+)(#[^"]*)?"/g)) {
    const url = m[1]; if (!url || visti.has(url)) continue;
    if (ignora.includes(url)) continue;
    const r = await fetch(new URL(url, base), { headers: { connection: 'close' } }); await r.arrayBuffer(); visti.set(url, r.status);
    if (r.status !== 200) { errori++; console.log('ROTTO', p, '→', url, r.status); }
  }
}
console.log(`${pagine.length} pagine, ${visti.size} link interni unici, ${errori} rotti`);
process.exit(errori ? 1 : 0);
