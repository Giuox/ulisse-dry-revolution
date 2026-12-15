import { CONFIG } from './config.js';
import { prezzoPerQuantita } from './calcolo.js';

const cent = (x) => Math.round(x * 100) / 100;
export const QTA_MAX = 9999;

/** Tiene solo SKU noti con quantità intere tra 1 e QTA_MAX; qualsiasi altra cosa diventa carrello vuoto. */
function pulisci(stato, skuValidi) {
  if (!stato || typeof stato !== 'object' || Array.isArray(stato)) return {};
  const out = {};
  for (const [sku, q] of Object.entries(stato)) {
    const n = Number(q);
    if (skuValidi.includes(sku) && Number.isInteger(n) && n > 0 && n <= QTA_MAX) out[sku] = n;
  }
  return out;
}

function storageDiDefault() {
  try { return globalThis.localStorage; } catch { return undefined; }
}

/** Carrello del prototipo. Persiste nello storage se disponibile, altrimenti in memoria. */
export function creaCarrello({ storage = storageDiDefault(), canale = 'b2c', config = CONFIG } = {}) {
  const key = 'udr-carrello-' + canale;
  const scaglioni = canale === 'b2b' ? config.scaglioniB2B : config.scaglioniB2C;
  const memoria = new Map();
  const listeners = new Set();
  const skuValidi = [config.sku];

  const leggi = () => {
    try {
      const raw = storage ? storage.getItem(key) : null;
      if (raw !== null && raw !== undefined) return pulisci(JSON.parse(raw), skuValidi);
    } catch { /* storage bloccato o JSON rotto: uso la memoria */ }
    return pulisci(memoria.get(key), skuValidi);
  };
  const scrivi = (stato) => {
    memoria.set(key, stato);
    try { storage?.setItem(key, JSON.stringify(stato)); } catch { /* resta in memoria */ }
    listeners.forEach((fn) => fn());
  };

  const pezzi = (stato) => Object.values(stato).reduce((a, b) => a + b, 0);

  const api = {
    righe() {
      const stato = leggi();
      const unit = prezzoPerQuantita(pezzi(stato), scaglioni);
      return Object.entries(stato).map(([sku, qta]) => ({
        sku, nome: config.nomeProdotto, qta, prezzoUnitario: unit, totale: cent(qta * unit)
      }));
    },
    aggiungi(sku, qta) { const s = leggi(); api.imposta(sku, (s[sku] ?? 0) + qta); },
    imposta(sku, qta) {
      const s = leggi();
      const n = Math.min(QTA_MAX, Math.max(0, Math.floor(Number(qta) || 0)));
      if (n === 0) delete s[sku]; else s[sku] = n;
      scrivi(s);
    },
    rimuovi(sku) { api.imposta(sku, 0); },
    svuota() { scrivi({}); },
    totali() {
      const subtotale = cent(api.righe().reduce((a, r) => a + r.totale, 0));
      const n = pezzi(leggi());
      const sp = config.spedizione;
      const spedizione = n === 0 || subtotale >= sp.gratisDa ? 0 : sp.costoFisso;
      return { subtotale, spedizione, totale: cent(subtotale + spedizione), pezzi: n };
    },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
  return api;
}
