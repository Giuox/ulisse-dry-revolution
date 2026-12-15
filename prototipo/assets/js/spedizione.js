import { CONFIG } from './config.js';

const TZ = 'Europe/Rome';
const fmtParti = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const fmtEtichetta = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });
const fmtGiorno = new Intl.DateTimeFormat('it-IT', { weekday: 'long', timeZone: TZ });

function partiRoma(date) {
  const p = Object.fromEntries(fmtParti.formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, H: +p.hour, M: +p.minute };
}
const chiave = (y, m, d, H, M) => (((y * 100 + m) * 100 + d) * 100 + H) * 100 + M;
// Giorno di calendario come Date UTC a mezzogiorno: aritmetica sui giorni senza problemi di ora legale.
const giorno = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12));
const piuGiorni = (g, n) => new Date(g.getTime() + n * 86400000);

/** Giorno lavorativo (lun-ven) precedente a g. */
function lavorativoPrecedente(g) {
  let c = piuGiorni(g, -1);
  while (c.getUTCDay() === 0 || c.getUTCDay() === 6) c = piuGiorni(c, -1);
  return c;
}

/**
 * Prossima data di partenza. Ogni giorno di spedizione richiede l'ordine entro le cutoffOra
 * del giorno lavorativo precedente (lunedì → venerdì, martedì → lunedì), ora di Roma.
 */
export function prossimaPartenza(now, conf = CONFIG.spedizione) {
  const r = partiRoma(now);
  const adesso = chiave(r.y, r.m, r.d, r.H, r.M);
  const oggi = giorno(r.y, r.m, r.d);
  for (let i = 0; i <= 14; i++) {
    const g = piuGiorni(oggi, i);
    if (!conf.giorni.includes(g.getUTCDay())) continue;
    const c = lavorativoPrecedente(g);
    const cutoff = chiave(c.getUTCFullYear(), c.getUTCMonth() + 1, c.getUTCDate(), conf.cutoffOra, 0);
    if (adesso < cutoff) {
      const ora = String(conf.cutoffOra).padStart(2, '0') + ':00';
      return { data: g, etichetta: fmtEtichetta.format(g), scadenza: `${fmtGiorno.format(c)} alle ${ora}` };
    }
  }
  throw new Error('Nessuna data di partenza nei prossimi 14 giorni');
}
