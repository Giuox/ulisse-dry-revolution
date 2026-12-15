import { CONFIG } from './config.js';

const cent = (x) => Math.round(x * 100) / 100;

/** Converte l'input dell'utente in m² (accetta virgola e spazi). null se non valido o <= 0. */
export function parseArea(input) {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) && input > 0 ? input : null;
  let t = String(input).replace(/\s+/g, '');
  // Formato italiano con punto delle migliaia: 1.500 / 1.234,5
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Prezzo unitario dello scaglione più alto con min <= qta. */
export function prezzoPerQuantita(qta, scaglioni) {
  let prezzo = scaglioni[0].prezzo;
  for (const s of scaglioni) if (qta >= s.min) prezzo = s.prezzo;
  return prezzo;
}

/** Calcola seminiere, prezzo e avvisi per un prato. */
export function calcolaPrato({ area, modo = 'nuovo', sole = 'pieno' }, config = CONFIG) {
  const mq = parseArea(area);
  if (mq === null) return { ok: false, errore: 'area', seminiere: 0, piantine: 0, prezzoUnitario: 0, totale: 0, avvisi: [] };
  const seminiere = Math.ceil(mq / config.mqPerSeminiera[modo] - 1e-9);
  const prezzoUnitario = prezzoPerQuantita(seminiere, config.scaglioniB2C);
  const avvisi = [];
  if (sole === 'ombra' || sole === 'parziale') avvisi.push(sole);
  if (mq > config.sogliaIrrigazioneMq) avvisi.push('irrigazione');
  if (mq > config.sogliaPreventivoMq) avvisi.push('preventivo');
  return {
    ok: true, errore: null, seminiere,
    piantine: seminiere * config.piantinePerSeminiera,
    prezzoUnitario, totale: cent(seminiere * prezzoUnitario), avvisi
  };
}

const fmtEuro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
/** 574.2 → "574,20 €" */
export const formatEuro = (n) => fmtEuro.format(n);
