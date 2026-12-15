// LCP e peso trasferito con rete "4G lento" (1,6 Mbps, RTT 150 ms) e CPU 4× rallentata, cache svuotata.
// Uso: node tools/misura-lcp.mjs [base]  (server attivo: npm run serve). Riusa il driver CDP della skill di design.
import { Browser } from 'file:///C:/Users/vernu/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const base = process.argv[2] || 'http://localhost:5173/';
const pagine = ['index.html', 'prato.html', 'vivi-il-tuo-prato.html'];
const b = await Browser.launch();
try {
  for (const p of pagine) {
    for (const [nome, w, h, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
      const pg = await b.newPage({ width: w, height: h, mobile });
      await pg.send('Network.enable');
      await pg.send('Network.clearBrowserCache');
      await pg.send('Network.setCacheDisabled', { cacheDisabled: true });
      await pg.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
      await pg.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      let byte = 0; const off = b.on(pg.sessionId, 'Network.loadingFinished', (e) => { byte += e.encodedDataLength; });
      await pg.goto(base + p, { timeoutMs: 60000, settleMs: 4000 });
      const lcp = await pg.eval(() => new Promise((res) => {
        new PerformanceObserver((l) => { const e = l.getEntries().at(-1); res({ ms: Math.round(e.startTime), el: e.element?.tagName + ' ' + (e.url || '').split('/').pop() }); })
          .observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => res(null), 3000);
      }));
      off?.();
      console.log(`${p} ${nome}: LCP ${lcp?.ms ?? '?'} ms (${lcp?.el ?? '-'}), trasferiti ${(byte / 1024).toFixed(0)} KB`);
      await pg.close();
    }
  }
} finally { await b.close(); }
