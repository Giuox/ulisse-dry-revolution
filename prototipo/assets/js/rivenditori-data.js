import { CONFIG } from './config.js';

// Dati di ESEMPIO: la rete reale dei rivenditori arriverà dal cliente.
export const RIVENDITORI = [
  { nome: 'Esempio — Garden center', citta: 'Ragusa', provincia: 'RG', regione: 'Sicilia', tipo: 'Garden center' },
  { nome: 'Esempio — Vivaio', citta: 'Catania', provincia: 'CT', regione: 'Sicilia', tipo: 'Vivaio' },
  { nome: 'Esempio — Giardiniere', citta: 'Lecce', provincia: 'LE', regione: 'Puglia', tipo: 'Giardiniere' }
];

export const REGIONI = ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana', 'Trentino-Alto Adige', 'Umbria', "Valle d'Aosta", 'Veneto'];

/** P.IVA italiana: 11 cifre (spazi ignorati). Il controllo del codice di controllo arriverà con WooCommerce. */
export const validaPiva = (s) => /^\d{11}$/.test(String(s ?? '').replace(/\s+/g, ''));

export const filtraPerRegione = (regione) => (regione ? RIVENDITORI.filter((r) => r.regione === regione) : RIVENDITORI.slice());

export function verificaOrdineB2B(qta, minimo = CONFIG.minimoB2B) {
  const n = Number(qta);
  if (!Number.isInteger(n) || n < minimo) return { ok: false, errore: `Ordine minimo ${minimo} seminiere` };
  return { ok: true, errore: null };
}
