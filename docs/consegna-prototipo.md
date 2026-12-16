# Prototipo Ulisse Dry Revolution — note di consegna

Prototipo HTML/CSS/JS statico del sito e-commerce (fase 1). Serve a far vedere al cliente
struttura, aspetto e funzioni prima del passaggio a WooCommerce (fase 2). Niente pagamenti veri,
niente backend: ordini, moduli e login sono simulati e restano nel browser.

## Come avviarlo

```bash
npm install          # solo per gli strumenti (modello 3D); il sito non ha dipendenze
npm run serve        # http://localhost:5173
npm test             # 40 test sulla logica (calcolo, spedizione, carrello, omografia, rivenditori)
```

Serve un server locale: header e footer arrivano da `prototipo/partials/` via `fetch`.
Aperto con doppio clic dal file system il sito si legge, ma senza menu e footer.

Strumenti in `tools/`:
- `pagina.py` genera le pagine di contenuto da `tools/corpi/*.html` (head, header e footer comuni).
- `genera-prato-3d.mjs` (`npm run prato3d`) rigenera il modello AR `assets/3d/prato-ulisse.glb`.
- `crawl-link.mjs` controlla che tutti i link interni rispondano (server acceso).
- `misura-lcp.mjs` misura LCP e peso con rete 4G lenta (1,6 Mbps, RTT 150 ms) e CPU 4× più lenta.

## Pagine

| Pagina | File | Cosa fa |
| --- | --- | --- |
| Home | `index.html` | Hero, numeri, calcolatore, prato nuovo/rinforzo/terreni difficili, FAQ, invito all'AR |
| Prodotto | `prato.html` | Seminiera da 84 piantine, prezzi a scaglioni, data di partenza, calcolatore, aggiunta al carrello |
| Carrello | `carrello.html` | Righe, quantità, spedizione gratuita da 150 €, data di partenza |
| Checkout | `checkout.html` | Dati, avviso "serve qualcuno in casa", validazione; pagamento non collegato |
| Grazie | `grazie.html` | Numero d'ordine simulato e data di partenza |
| Perché Ulisse | `perche-ulisse.html` | Confronto con il prato inglese, cosa non fa |
| Come si pianta | `come-si-pianta.html` | Prato nuovo, rinforzo, cura stagione per stagione |
| Risultati | `risultati.html` | Prima/dopo (foto provvisorie), spazio recensioni vuoto |
| FAQ | `faq.html` | 11 domande |
| Contatti | `contatti.html` | Modulo contatto e preventivo posa (simulati) |
| Note legali | `legale.html` | Segnaposto per privacy, condizioni, spedizioni e resi |
| Rivenditori | `rivenditori.html` | Vantaggi, richiesta con P.IVA e SDI/PEC, "Trova un rivenditore" per regione |
| Area rivenditori | `area-rivenditori.html` | Login finto, listino B2B, ordine rapido (minimo 10), materiali |
| Vivi ora il tuo prato | `vivi-il-tuo-prato.html` | Prato 3D 2×2 m in AR (iPhone Quick Look, Android Scene Viewer/WebXR) e simulazione su foto |

## Valori provvisori (da confermare con il cliente)

Tutti in `prototipo/assets/js/config.js`, un solo punto da correggere:

| Valore | Nel prototipo |
| --- | --- |
| Prezzo seminiera | 22,00 € IVA inclusa |
| Scaglioni privati | 1–4: 22,00 € · 5–9: 20,90 € · 10+: 19,80 € |
| Scaglioni rivenditori | 10–49: 15,00 € · 50–99: 13,50 € · 100+: 12,00 € (IVA esclusa) |
| Minimo rivenditori | 10 seminiere |
| Copertura per seminiera | 4,2 m² prato nuovo (84 piantine / 20 al m²), 8 m² rinforzo |
| Soglia impianto irrigazione | oltre 20 m² |
| Soglia preventivo | oltre 2.000 m² |
| Spedizione | lunedì e martedì, ordini entro le 12 del giorno lavorativo prima, 8,50 €, gratis da 150 € |

Testi marcati `<!-- DATO DA CONFERMARE -->` nell'HTML: copertura per seminiera (home), nessuna
percentuale di risparmio idrico finché non c'è un dato verificabile (perche-ulisse), preparazione del
terreno e calendario di cura (come-si-pianta), tempi di copertura (faq), istruzioni all'arrivo (grazie).
Da validare anche la tabella di confronto con il prato inglese in `perche-ulisse.html`.

Contenuti di esempio: i tre rivenditori ("Esempio — …"), indirizzo, telefono, email e P.IVA del
vivaio ("da confermare"), i materiali scaricabili dell'area rivenditori, i testi legali.

## Immagini

**Foto del cliente** (giardini con prato Ulisse, ricevute il 2026-12-15) in `assets/img/giardini/`,
WebP 1024 px + versione `-640`: hero della home, prodotto, Perché Ulisse, Come si pianta, la galleria
"Giardini con Ulisse" in Risultati e le tessere fotografiche delle altre pagine.

**Generate con l'intelligenza artificiale** (Canva) in `assets/img/crescita/`: le tre fasi della
crescita in home (piantina, radici, ciuffo) e l'immagine d'apertura con il tramonto tra gli ulivi.
Sono illustrazioni d'atmosfera, dichiarate nei crediti del footer: non vanno mai usate come prova
di un risultato. L'ultima fase della crescita usa una foto vera del cliente.

**Contatti** in footer e in Contatti: indirizzo (Contrada Papazza, Scicli) e partita IVA verificati
nel registro imprese; telefono, WhatsApp ed email presi dai canali pubblici del vivaio, da far
confermare al cliente.

**Ancora provvisorie**, CC0 da rawpixel (generiche, non mostrano il prodotto), da sostituire tenendo
nome e formato:

- `PROVV-vivaio-seminiere.webp` — "Seedlings tray, farming, agriculture" (U.S. Department of Agriculture): serve una foto vera delle seminiere da 84 alveoli
- `PROVV-fili-controluce.webp` — "Blades grass Yangling": serve un primo piano della foglia di Ulisse
- `PROVV-terra-secca.webp` — "dry cracked soil": può restare, è usata come contrasto (dove l'acqua manca)

La seminiera è disegnata in SVG (`assets/js/seminiera.js`). Il prato 3D (`assets/3d/prato-ulisse.glb`,
1,3 MB) e la texture del simulatore su foto sono generati in codice: un modello o una texture
fotografica fornita dal vivaio li renderebbe più fedeli. `model-viewer` 4.4.0 è incluso in
`assets/vendor/` con la sua licenza (Apache 2.0).

## Domande aperte per il cliente

1. Hosting per WooCommerce e plugin B2B.
2. Dominio.
3. Zone e tariffe di spedizione; contrassegno sì o no.
4. Prezzi sul sito rispetto ad Amazon e Mondonatura; listino B2B e minimi.
5. Periodo d'impianto consigliato e copertura reale per seminiera (4,2, 5 o 8 m²: quando l'una, quando l'altra).
6. Dati verificabili per le affermazioni (acqua risparmiata, resistenza) e foto/video disponibili.
7. Chi gestisce ordini e approvazioni rivenditori ogni giorno.
8. Diritto di recesso per piante vive e obblighi fitosanitari (passaporto delle piante, RUOP): da verificare con il consulente.

## Fase 2: mappa pagina → WooCommerce

Le classi principali seguono già i nomi di WooCommerce (`.woocommerce`, `.product`, `.product_title`,
`.single_add_to_cart_button`, `.cart`, `.checkout`, `.checkout-button`, `.woocommerce-MyAccount`).

| Prototipo | WooCommerce / WordPress |
| --- | --- |
| `index.html` | `front-page.php` |
| `prato.html` | `woocommerce/single-product.php` (+ `content-single-product.php`) |
| `carrello.html` | pagina Carrello, `woocommerce/cart/cart.php` |
| `checkout.html` | pagina Checkout, `woocommerce/checkout/form-checkout.php` |
| `grazie.html` | `woocommerce/checkout/thankyou.php` |
| `area-rivenditori.html` | Il mio account, `woocommerce/myaccount/*` + plugin B2B (ruolo rivenditore, listino, minimo) |
| `rivenditori.html` | pagina con modulo di registrazione B2B e mappa/elenco rivenditori |
| `perche-ulisse.html`, `come-si-pianta.html`, `risultati.html`, `faq.html`, `contatti.html`, `legale.html` | pagine WordPress con template di pagina dedicati |
| `vivi-il-tuo-prato.html` | template di pagina con `model-viewer` e `simulatore-foto.js` come asset del tema |
| `partials/header.html`, `partials/footer.html` | `header.php`, `footer.php` |
| `assets/js/config.js` | impostazioni del tema (Customizer o ACF Options): prezzi e copertura modificabili senza codice |
| `calcolo.js`, `spedizione.js`, `omografia.js` | restano JS del tema; prezzi e scaglioni lato server con le regole di WooCommerce |

## Controlli fatti

- `npm test`: 40 test passati.
- Link interni: 14 pagine, 0 rotti.
- Inspector di design a 390, 768 e 1440 px: 0 errori sulle pagine di contenuto e di prodotto. Le pagine
  funzionali (carrello, checkout, grazie, note legali, area rivenditori) non raggiungono il minimo di
  foto e di movimento richiesto alle pagine vetrina, per scelta.
- Contrasto AA del testo su 12 pagine: nessun errore. Anello di focus visibile su ogni sfondo.
- Movimento ridotto: nessuna animazione, contenuti tutti visibili, contatori al valore finale.
- Senza JavaScript: contenuti leggibili, menu di riserva, regola veloce al posto del calcolatore.
- LCP con 4G lento e CPU 4× più lenta: home 1,6 s, prodotto 1,5–1,6 s. Peso home 244 KB.
- AR: provata solo su desktop (il pulsante si nasconde e compare l'avviso). Prova su telefono vero da fare con un link HTTPS.
