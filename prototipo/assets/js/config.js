// Valori del prototipo. Tutto ciò che è marcato PROVVISORIO va confermato dal cliente.
export const CONFIG = {
  sku: 'UDR-84',
  nomeProdotto: 'Seminiera Ulisse Dry Revolution · 84 piantine',
  prezzoBase: 22.00, // € a seminiera, PROVVISORIO
  piantinePerSeminiera: 84,
  // PROVVISORIO: 84 piantine / 20 al m² = 4,2 m²; 8 m² = massimo dichiarato (rinforzo)
  mqPerSeminiera: { nuovo: 4.2, rinforzo: 8 },
  scaglioniB2C: [ { min: 1, prezzo: 22.00 }, { min: 5, prezzo: 20.90 }, { min: 10, prezzo: 19.80 } ], // PROVVISORIO
  scaglioniB2B: [ { min: 10, prezzo: 15.00 }, { min: 50, prezzo: 13.50 }, { min: 100, prezzo: 12.00 } ], // PROVVISORIO
  minimoB2B: 10, // PROVVISORIO
  sogliaIrrigazioneMq: 20,
  sogliaPreventivoMq: 2000,
  spedizione: { giorni: [1, 2], cutoffOra: 12, costoFisso: 8.50, gratisDa: 150 } // PROVVISORIO
};
