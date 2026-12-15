// Il motivo del sito: la seminiera da 84 alveoli (12 × 7), disegnata in SVG.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Restituisce il markup SVG di una seminiera. Ogni cella è 10×10 unità con lato 8 e raggio 22%.
 * Le celle piene hanno class="cella piena", le altre class="cella vuota"; i colori vengono dal CSS.
 */
export function svgSeminiera({ colonne = 12, righe = 7, piene = 0, titolo = '' } = {}) {
  const tot = colonne * righe;
  const n = Math.max(0, Math.min(tot, Math.floor(piene)));
  const lato = 8, passo = 10, r = (lato * 0.22).toFixed(2);
  let celle = '';
  for (let i = 0; i < tot; i++) {
    const x = (i % colonne) * passo + 1, y = Math.floor(i / colonne) * passo + 1;
    celle += `<rect class="cella ${i < n ? 'piena' : 'vuota'}" x="${x}" y="${y}" width="${lato}" height="${lato}" rx="${r}" style="--i:${i}"/>`;
  }
  const t = titolo ? `<title>${esc(titolo)}</title>` : '';
  const aria = titolo ? 'role="img"' : 'aria-hidden="true"';
  return `<svg class="seminiera" viewBox="0 0 ${colonne * passo} ${righe * passo}" ${aria} xmlns="http://www.w3.org/2000/svg">${t}${celle}</svg>`;
}
