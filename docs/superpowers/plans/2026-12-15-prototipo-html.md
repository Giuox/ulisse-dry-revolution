# Ulisse Dry Revolution — Prototipo HTML (fase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prototipo navigabile in locale del sito ufficiale Ulisse Dry Revolution (B2C + B2B), pronto da mostrare al cliente e da portare su WooCommerce.

**Architecture:** HTML/CSS/JS vanilla senza build. Header e footer sono partial iniettati da `layout.js` via `fetch`, quindi serve un server locale. La logica (calcolo prato, data di spedizione, carrello) sta in moduli ES puri testati con `node --test`. I valori provvisori del cliente stanno tutti in `assets/js/config.js`. Ogni pagina è fatta di sezioni `<section data-section="…">` indipendenti, che in fase 2 diventeranno template-part di WooCommerce.

**Tech Stack:** HTML5, CSS custom properties, ES modules, Node 24 (`node --test`) per i test, `python -m http.server` per l'anteprima, Playwright (MCP playwright-edge) per gli screenshot, skill `design-taste-frontend` per direzione visiva e controllo.

**Spec:** `C:\Users\vernu\UlisseDryRevolution\docs\2026-12-15-sito-ecommerce-design.md`

Tutti i percorsi sono relativi a `C:\Users\vernu\UlisseDryRevolution\`.

## Global Constraints

- Lingua: solo italiano, con accenti corretti.
- Menu principale con al massimo 5 voci. CTA ricorrente con il testo esatto **"Calcola il tuo prato"**.
- Nessun numero non verificato nei claim (niente "−XX% acqua"). Usare formule qualitative ("molta meno acqua del prato inglese") e un commento `<!-- DATO DA CONFERMARE: … -->`.
- Tutti i valori provvisori (prezzi, scaglioni, m²/seminiera, orari di cutoff) vivono solo in `assets/js/config.js`, con il commento `// PROVVISORIO`.
- Spedizioni solo lunedì e martedì, con fuso `Europe/Rome`.
- Pieno sole obbligatorio: con "ombra" il calcolatore non mostra la CTA d'acquisto. Sopra i 20 m² consiglia l'irrigazione.
- Mobile-first. LCP sotto 2,5 s sulla home in locale (throttling 4G di Playwright). Rispettare `prefers-reduced-motion`.
- Nessuna dipendenza esterna a runtime: font self-hosted in `assets/fonts/`, niente CDN.
- Nomi delle classi per le pagine Woo: `.woocommerce`, `.product`, `.cart`, `.checkout`, `.woocommerce-MyAccount` sui wrapper delle pagine equivalenti.
- Nessun riferimento all'agenzia o a email aziendali nel codice e nei testi.

## Review Focus

1. Decimali con la virgola ("12,5") e spazi nel campo m²: vanno accettati come 12.5. → test in Task 1.
2. Area vuota, 0, negativa o non numerica: niente risultato e messaggio "Inserisci i metri quadri". Area oltre 2000 m²: suggerire il preventivo o il canale rivenditori. → test in Task 1.
3. Ordine esattamente all'orario di cutoff, e ordine di sabato o domenica: data di partenza corretta in `Europe/Rome` anche se il PC è su un altro fuso. → test in Task 2.
4. `localStorage` non disponibile (navigazione privata o `file://`): il carrello funziona in memoria senza errori. → test in Task 3.
5. JS disattivato: la pagina prodotto mostra comunque la regola "1 seminiera ogni ~4 m², pieno sole" e un link a contatti. → verifica in Task 6.

---

## File Structure

```
prototipo/
  index.html               home
  prato.html               pagina prodotto + calcolatore incorporato
  perche-ulisse.html
  come-si-pianta.html
  risultati.html
  faq.html
  contatti.html            contatti + richiesta preventivo posa
  carrello.html            .woocommerce .cart
  checkout.html            .woocommerce .checkout (simulato)
  grazie.html              conferma ordine simulata
  rivenditori.html         diventa rivenditore + trova rivenditore
  area-rivenditori.html    login finto + listino + ordine rapido (.woocommerce-MyAccount)
  legale.html              privacy / condizioni / spedizioni e resi (ancore)
  partials/header.html
  partials/footer.html
  assets/css/tokens.css    colori, font, spazi, raggi, ombre
  assets/css/base.css      reset, tipografia, layout
  assets/css/components.css bottoni, card, form, badge, calcolatore, carrello
  assets/js/config.js      valori PROVVISORI
  assets/js/calcolo.js     logica pura del prato
  assets/js/spedizione.js  logica pura della data di partenza
  assets/js/carrello.js    store del carrello (storage iniettabile)
  assets/js/layout.js      inietta i partial, stato del menu, badge del carrello
  assets/js/calcolatore-ui.js  collega il form del calcolatore a calcolo + carrello
  assets/js/motion.js      reveal allo scroll e contatori (rispetta reduced-motion)
  assets/js/omografia.js   logica pura della prospettiva (simulatore foto)
  assets/js/simulatore-foto.js
  assets/3d/prato-ulisse.glb  modello AR provvisorio
  assets/vendor/model-viewer.min.js
  vivi-il-tuo-prato.html   AR 3D + simulazione su foto
  assets/fonts/            font self-hosted
  assets/img/              immagini provvisorie (generate) + logo testuale SVG
tests/
  calcolo.test.mjs
  spedizione.test.mjs
  carrello.test.mjs
package.json               solo script: "test": "node --test tests/"
README.md                  come avviare l'anteprima
```

---

### Task 1: Scaffold, config e logica del calcolo

**Files:**
- Create: `package.json`, `README.md`, `.gitignore`, `prototipo/assets/js/config.js`, `prototipo/assets/js/calcolo.js`
- Test: `tests/calcolo.test.mjs`

**Interfaces:**
- Produces:
  - `CONFIG` (export da `config.js`):
    ```js
    export const CONFIG = {
      prezzoBase: 22.00,                       // € a seminiera, PROVVISORIO
      piantinePerSeminiera: 84,
      mqPerSeminiera: { nuovo: 4.2, rinforzo: 8 }, // PROVVISORIO (84/20 = 4,2 m²; 8 = massimo dichiarato)
      scaglioniB2C: [ {min:1, prezzo:22.00}, {min:5, prezzo:20.90}, {min:10, prezzo:19.80} ], // PROVVISORIO
      scaglioniB2B: [ {min:10, prezzo:15.00}, {min:50, prezzo:13.50}, {min:100, prezzo:12.00} ], // PROVVISORIO
      minimoB2B: 10,
      sogliaIrrigazioneMq: 20,
      sogliaPreventivoMq: 2000,
      spedizione: { giorni: [1, 2], cutoffOra: 12, costoFisso: 8.50, gratisDa: 150 } // PROVVISORIO
    };
    ```
  - `parseArea(input: string|number) -> number|null` (gestisce virgola e spazi; `null` se non valida o ≤ 0)
  - `prezzoPerQuantita(qta: number, scaglioni: Array<{min,prezzo}>) -> number` (prezzo unitario dello scaglione più alto con `min ≤ qta`)
  - `calcolaPrato({ area, modo: 'nuovo'|'rinforzo', sole: 'pieno'|'parziale'|'ombra' }, config = CONFIG) -> { ok: boolean, errore: null|'area', seminiere, piantine, prezzoUnitario, totale, avvisi: string[] }` con `avvisi` ⊆ `['ombra','parziale','irrigazione','preventivo']`

- [ ] **Step 1: Init repo e scaffold**

`git init` nella root; `package.json` con `{"name":"ulisse-prototipo","private":true,"type":"module","scripts":{"test":"node --test tests/","serve":"python -m http.server 5173 -d prototipo"}}`; `.gitignore` con `node_modules/`, `.playwright-mcp/`; README di 5 righe con `npm run serve` → http://localhost:5173.

- [ ] **Step 2: Scrivi il test che fallisce**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArea, prezzoPerQuantita, calcolaPrato } from '../prototipo/assets/js/calcolo.js';
import { CONFIG } from '../prototipo/assets/js/config.js';

test('parseArea accetta virgola e spazi', () => {
  assert.equal(parseArea(' 12,5 '), 12.5);
  assert.equal(parseArea('120'), 120);
  for (const bad of ['', '0', '-3', 'abc', null]) assert.equal(parseArea(bad), null);
});
test('prezzoPerQuantita sceglie lo scaglione', () => {
  assert.equal(prezzoPerQuantita(1, CONFIG.scaglioniB2C), 22.00);
  assert.equal(prezzoPerQuantita(5, CONFIG.scaglioniB2C), 20.90);
  assert.equal(prezzoPerQuantita(30, CONFIG.scaglioniB2C), 19.80);
});
test('prato nuovo 120 m² pieno sole', () => {
  const r = calcolaPrato({ area: 120, modo: 'nuovo', sole: 'pieno' });
  assert.equal(r.ok, true);
  assert.equal(r.seminiere, 29);            // ceil(120 / 4.2)
  assert.equal(r.piantine, 29 * 84);
  assert.equal(r.prezzoUnitario, 19.80);
  assert.equal(r.totale, 574.20);
  assert.deepEqual(r.avvisi, ['irrigazione']);
});
test('rinforzo usa 8 m² a seminiera', () => {
  assert.equal(calcolaPrato({ area: 16, modo: 'rinforzo', sole: 'pieno' }).seminiere, 2);
});
test('ombra: avviso, risultato ok ma segnalato', () => {
  const r = calcolaPrato({ area: 10, modo: 'nuovo', sole: 'ombra' });
  assert.ok(r.avvisi.includes('ombra'));
});
test('area non valida', () => {
  assert.deepEqual(calcolaPrato({ area: '', modo: 'nuovo', sole: 'pieno' }).errore, 'area');
});
test('area enorme suggerisce preventivo', () => {
  assert.ok(calcolaPrato({ area: 2500, modo: 'nuovo', sole: 'pieno' }).avvisi.includes('preventivo'));
});
test('totale arrotondato al centesimo', () => {
  const r = calcolaPrato({ area: 21, modo: 'nuovo', sole: 'pieno' }); // 5 seminiere × 20.90
  assert.equal(r.totale, 104.50);
});
```

- [ ] **Step 3: Esegui e verifica il fallimento**

Run: `npm test` → Expected: FAIL (`Cannot find module …calcolo.js`).

- [ ] **Step 4: Implementa `config.js` e `calcolo.js`**

`seminiere = Math.ceil(area / mqPerSeminiera[modo] - 1e-9)` (epsilon contro errori float); `totale = Math.round(seminiere * prezzoUnitario * 100) / 100`. Avvisi in quest'ordine: `ombra`/`parziale`, poi `irrigazione` se `area > sogliaIrrigazioneMq`, poi `preventivo` se `area > sogliaPreventivoMq`.

- [ ] **Step 5: Verifica che i test passino**

Run: `npm test` → Expected: tutti PASS.

- [ ] **Step 6: Commit**

`git add -A && git commit -m "feat: scaffold prototipo e logica calcolo prato"`

---

### Task 2: Data di partenza della spedizione

**Files:**
- Create: `prototipo/assets/js/spedizione.js`
- Test: `tests/spedizione.test.mjs`

**Interfaces:**
- Consumes: `CONFIG.spedizione`
- Produces: `prossimaPartenza(now: Date, conf = CONFIG.spedizione) -> { data: Date, etichetta: string }`, dove `etichetta` è nel formato `"lunedì 21 dicembre"` (`Intl.DateTimeFormat('it-IT', {weekday:'long', day:'numeric', month:'long', timeZone:'Europe/Rome'})`)

**Regola:** il lunedì richiede l'ordine entro **venerdì alle 12:00**; il martedì entro **lunedì alle 12:00** (ora di Roma). La partenza è il primo giorno valido che rispetta il suo cutoff.

- [ ] **Step 1: Scrivi il test che fallisce**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prossimaPartenza } from '../prototipo/assets/js/spedizione.js';
const at = iso => new Date(iso); // ISO con offset esplicito di Roma (+01:00 in dicembre)

test('mercoledì → lunedì successivo', () => {
  assert.equal(prossimaPartenza(at('2026-12-16T10:00:00+01:00')).etichetta, 'lunedì 21 dicembre');
});
test('venerdì 11:59 → lunedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T11:59:00+01:00')).etichetta, 'lunedì 21 dicembre');
});
test('venerdì 12:00 esatte → martedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T12:00:00+01:00')).etichetta, 'martedì 22 dicembre');
});
test('domenica → martedì', () => {
  assert.equal(prossimaPartenza(at('2026-12-20T09:00:00+01:00')).etichetta, 'martedì 22 dicembre');
});
test('lunedì 12:30 → lunedì successivo', () => {
  assert.equal(prossimaPartenza(at('2026-12-21T12:30:00+01:00')).etichetta, 'lunedì 28 dicembre');
});
test('fuso del PC diverso: stesso istante, stessa risposta', () => {
  assert.equal(prossimaPartenza(at('2026-12-18T11:30:00Z')).etichetta, 'martedì 22 dicembre'); // 12:30 a Roma
});
```

- [ ] **Step 2: Esegui → FAIL** (`npm test`, modulo mancante)

- [ ] **Step 3: Implementa `prossimaPartenza`**

Ricava giorno della settimana, data e ora di Roma con `Intl.DateTimeFormat(... timeZone:'Europe/Rome').formatToParts`. Itera i prossimi 14 giorni di calendario romano. Per ogni lunedì o martedì calcola il cutoff (venerdì precedente alle 12:00 per il lunedì, lunedì alle 12:00 per il martedì) e restituisci il primo con `now < cutoff`. Il confronto si fa su chiavi numeriche `YYYYMMDDHHmm` di Roma, così non serve gestire offset e ora legale a mano.

- [ ] **Step 4: `npm test` → PASS**

- [ ] **Step 5: Commit** `feat: calcolo data di partenza spedizioni`

---

### Task 3: Store del carrello

**Files:**
- Create: `prototipo/assets/js/carrello.js`
- Test: `tests/carrello.test.mjs`

**Interfaces:**
- Consumes: `prezzoPerQuantita`, `CONFIG`
- Produces: `creaCarrello({ storage = globalThis.localStorage, canale = 'b2c' } = {}) -> { righe(): Array<{sku,nome,qta,prezzoUnitario,totale}>, aggiungi(sku: string, qta: number), imposta(sku, qta), rimuovi(sku), svuota(), totali(): { subtotale, spedizione, totale, pezzi } , onChange(fn) }`
  - unico SKU nella v1: `'UDR-84'`, nome "Seminiera Ulisse Dry Revolution · 84 piantine";
  - il prezzo unitario segue lo scaglione del canale (`scaglioniB2C` o `scaglioniB2B`) sulla quantità totale;
  - spedizione: `0` se `subtotale >= gratisDa` oppure carrello vuoto, altrimenti `costoFisso`;
  - chiave di storage: `'udr-carrello-' + canale`.

- [ ] **Step 1: Scrivi il test che fallisce**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creaCarrello } from '../prototipo/assets/js/carrello.js';
const memStorage = () => { const m = new Map(); return { getItem:k=>m.get(k)??null, setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k) }; };
const brokenStorage = { getItem(){ throw new Error('blocked'); }, setItem(){ throw new Error('blocked'); }, removeItem(){} };

test('aggiungi applica scaglione e spedizione', () => {
  const c = creaCarrello({ storage: memStorage() });
  c.aggiungi('UDR-84', 3);
  assert.deepEqual(c.totali(), { subtotale: 66.00, spedizione: 8.50, totale: 74.50, pezzi: 3 });
  c.aggiungi('UDR-84', 7); // 10 pz → 19.80
  assert.deepEqual(c.totali(), { subtotale: 198.00, spedizione: 0, totale: 198.00, pezzi: 10 });
});
test('persiste tra istanze', () => {
  const s = memStorage();
  creaCarrello({ storage: s }).aggiungi('UDR-84', 2);
  assert.equal(creaCarrello({ storage: s }).totali().pezzi, 2);
});
test('storage bloccato: funziona in memoria', () => {
  const c = creaCarrello({ storage: brokenStorage });
  c.aggiungi('UDR-84', 1);
  assert.equal(c.totali().pezzi, 1);
});
test('imposta 0 rimuove la riga', () => {
  const c = creaCarrello({ storage: memStorage() });
  c.aggiungi('UDR-84', 2); c.imposta('UDR-84', 0);
  assert.equal(c.righe().length, 0);
  assert.equal(c.totali().spedizione, 0);
});
test('canale b2b usa listino rivenditori', () => {
  const c = creaCarrello({ storage: memStorage(), canale: 'b2b' });
  c.aggiungi('UDR-84', 50);
  assert.equal(c.righe()[0].prezzoUnitario, 13.50);
});
```

- [ ] **Step 2: `npm test` → FAIL**
- [ ] **Step 3: Implementa `creaCarrello`** (ogni accesso allo storage dentro `try/catch`; in caso di errore si passa a una `Map` in memoria; tutti gli importi arrotondati al centesimo con `Math.round(x*100)/100`)
- [ ] **Step 4: `npm test` → PASS**
- [ ] **Step 5: Commit** `feat: store carrello con fallback in memoria`

---

### Task 4: Direzione visiva, design system e layout comune

**Files:**
- Create: `prototipo/assets/css/tokens.css`, `base.css`, `components.css`, `prototipo/partials/header.html`, `partials/footer.html`, `prototipo/assets/js/layout.js`, `prototipo/assets/js/motion.js`, `prototipo/assets/fonts/*`, `prototipo/assets/img/logo.svg`, `prototipo/_styleguide.html`

**Interfaces:**
- Consumes: `creaCarrello` (per il badge)
- Produces:
  - ogni pagina include `<header data-partial="header"></header>` … `<footer data-partial="footer"></footer>` e `<script type="module" src="assets/js/layout.js"></script>`;
  - `layout.js` esporta `carrello` (istanza condivisa `creaCarrello()`) e marca il link attivo con `aria-current="page"`;
  - badge del carrello: elemento `[data-cart-count]`;
  - `motion.js`: elementi con `data-reveal` compaiono allo scroll; `data-count-to="N"` anima un numero; entrambi no-op con `prefers-reduced-motion: reduce`;
  - componenti CSS: `.btn`, `.btn--primary`, `.btn--ghost`, `.card`, `.field`, `.badge`, `.notice--warn`, `.notice--info`, `.stat`, `.section`, `.container`.

- [ ] **Step 1: Carica la skill `design-taste-frontend`** e segui il suo processo di direzione per un sito e-commerce di brand. Input dalla spec §8: agritech/laboratorio del verde, macro della foglia, dati come strumenti di misura, tipografia tecnica, verde profondo + verde foglia + neutro luminoso, facile prima che d'effetto. Salva la direzione scelta (palette con codici, font, scala tipografica, regole di motion) in `docs/direzione-visiva.md`.
- [ ] **Step 2: Scrivi tokens, base e components** seguendo `docs/direzione-visiva.md`. Font self-hosted in WOFF2 con licenza OFL, scaricati in `assets/fonts/`.
- [ ] **Step 3: Partial header e footer.**
  - Header: logo, menu (**Il prato · Perché Ulisse · Come si pianta · Rivenditori · Contatti**), icona carrello con `[data-cart-count]`, CTA "Calcola il tuo prato" → `prato.html#calcolatore`. Hamburger accessibile su mobile.
  - Footer: contatti segnaposto, link legali, social di Torre Rosada, link "Area rivenditori".
- [ ] **Step 4: `layout.js` e `motion.js`** come da Interfaces.
- [ ] **Step 5: `_styleguide.html`** con tutti i componenti, per controllo visivo.
- [ ] **Step 6: Verifica.** `npm run serve`, poi screenshot Playwright di `/_styleguide.html` a 390 px e 1440 px. Esegui l'ispettore e il ciclo look-and-fix della skill finché non passa. Nessun errore in console.
- [ ] **Step 7: Commit** `feat: design system e layout comune`

---

### Task 5: Home

**Files:**
- Create: `prototipo/index.html`, `prototipo/assets/img/hero-*.webp` (provvisorie)

**Interfaces:**
- Consumes: layout comune (Task 4), `calcolaPrato` + `calcolatore-ui.js` (Task 6: in questo task il blocco calcolatore è markup statico con `data-calcolatore`, che il Task 6 attiverà)

**Sezioni (`data-section`), in ordine:** `hero` (titolo, sottotitolo, CTA "Calcola il tuo prato", visual della foglia) → `prove` (4 `.stat` qualitative: acqua, salinità/calcare, calpestio, meno tagli) → `calcolatore-mini` → `prima-dopo` (slider CSS/JS accessibile da tastiera) → `come-funziona` (3 passi) → `per-chi` (casa/villa, località di mare, terreni difficili) → `rivenditori-cta` ("Sei un vivaio o un giardiniere?") → `social` (2–3 reel come immagini statiche con link a Instagram).

- [ ] **Step 1: Immagini provvisorie.** Genera 4–6 immagini (macro della foglia, prato in villa al sole, prima/dopo) con ChatGPT su Edge o con Canva. Esporta in WebP, larghezza massima 1600 px, in `assets/img/`, con nome prefissato `PROVV-`.
- [ ] **Step 2: Markup e stile delle sezioni**, con testi in italiano nel tono dei social di Torre Rosada. Nessun numero non verificato.
- [ ] **Step 3: Verifica.** Screenshot a 390 e 1440 px; ispettore `design-taste-frontend`; misura LCP con Playwright (throttling 4G): sotto 2,5 s. Nessun errore in console.
- [ ] **Step 4: Commit** `feat: home`

---

### Task 6: Pagina prodotto e calcolatore interattivo

**Files:**
- Create: `prototipo/prato.html`, `prototipo/assets/js/calcolatore-ui.js`

**Interfaces:**
- Consumes: `calcolaPrato`, `parseArea`, `prossimaPartenza`, `carrello` (da `layout.js`), `CONFIG`
- Produces: `montaCalcolatore(root: HTMLElement) -> void`, attivato su ogni `[data-calcolatore]` (home e prodotto). Il form contiene `name="area"`, `name="modo"` (radio nuovo/rinforzo) e `name="sole"` (radio pieno/parziale/ombra); l'output va in `[data-esito]`; il bottone è `[data-aggiungi]`.

**Comportamento:**
- ricalcolo a ogni input;
- con errore `area`: messaggio "Inserisci i metri quadri";
- con `ombra`: `.notice--warn` con "Ulisse ha bisogno di pieno sole: in ombra non attecchisce bene. Scrivici e ti consigliamo." e bottone d'acquisto nascosto;
- con `parziale`: avviso morbido, acquisto consentito;
- con `irrigazione`: `.notice--info` più link al preventivo posa (`contatti.html#preventivo`);
- con `preventivo`: invito al contatto o al canale rivenditori;
- `[data-aggiungi]` aggiunge le seminiere al carrello e mostra la conferma.

**Pagina `prato.html` (`.woocommerce .product`):**
- galleria;
- titolo e prezzo da `CONFIG`;
- tabella degli scaglioni;
- calcolatore con `id="calcolatore"`;
- box "Ordina entro … → parte {etichetta}" da `prossimaPartenza(new Date())`;
- avviso "Serve qualcuno in casa alla consegna: sono piante vive";
- tab o accordion: caratteristiche, impianto, cura, spedizione.

**Fallback senza JS:** dentro `[data-calcolatore]` un `<noscript>` con "1 seminiera ogni ~4 m² per un prato nuovo · solo pieno sole · [scrivici]".

- [ ] **Step 1: Implementa `calcolatore-ui.js` e `prato.html`.**
- [ ] **Step 2: Verifica in browser con Playwright su `prato.html`.**

| Azione | Risultato atteso |
|---|---|
| Area `120`, nuovo, pieno | "29 seminiere", "574,20 €", avviso irrigazione |
| Area `12,5`, nuovo, pieno | "3 seminiere" |
| Area vuota | "Inserisci i metri quadri" |
| Sole `ombra` | avviso ombra, nessun bottone d'acquisto visibile |
| Clic su "Aggiungi" con 29 seminiere | `[data-cart-count]` = 29 |
| JS disattivato | testo del `noscript` visibile |

- [ ] **Step 3: Screenshot** a 390 e 1440 px, ispettore della skill, nessun errore in console.
- [ ] **Step 4: Commit** `feat: pagina prodotto e calcolatore`

---

### Task 7: Carrello, checkout simulato, conferma

**Files:**
- Create: `prototipo/carrello.html`, `prototipo/checkout.html`, `prototipo/grazie.html`, `prototipo/assets/js/checkout-ui.js`

**Interfaces:**
- Consumes: `carrello`, `prossimaPartenza`, `CONFIG`

**Contenuto:**
- **Carrello** (`.woocommerce .cart`): righe con quantità modificabile e rimozione, subtotale, spedizione, totale, soglia "spedizione gratis da 150 €" con barra di progresso, data di partenza, CTA al checkout. Se vuoto: stato vuoto con CTA "Calcola il tuo prato".
- **Checkout** (`.woocommerce .checkout`): dati di fatturazione e spedizione, checkbox "Sarò in casa per ricevere le piante" obbligatoria, note per il corriere, metodi di pagamento finti (carta, PayPal, contrassegno contrassegnato come "da confermare"), riepilogo. "Conferma ordine" valida i campi, svuota il carrello e va a `grazie.html?n=UDR-<timestamp>`.
- **Grazie:** numero d'ordine, data di partenza, cosa fare all'arrivo (3 punti), link a "Come si pianta". Banner fisso "Prototipo: nessun pagamento reale" su checkout e grazie.

- [ ] **Step 1: Implementa le tre pagine.**
- [ ] **Step 2: Verifica in Playwright** il flusso completo prodotto → carrello → modifica quantità a 10 (prezzo 19,80, spedizione 0) → checkout. L'invio senza la checkbox "Sarò in casa" deve dare errore sul campo; con tutti i campi compilati si arriva a `grazie.html` e il carrello risulta vuoto.
- [ ] **Step 3: Screenshot** a 390 e 1440 px, ispettore, nessun errore in console.
- [ ] **Step 4: Commit** `feat: carrello e checkout simulato`

---

### Task 8: Pagine di contenuto

**Files:**
- Create: `prototipo/perche-ulisse.html`, `come-si-pianta.html`, `risultati.html`, `faq.html`, `contatti.html`, `legale.html`

**Contenuto (fonte: spec §1, scheda Amazon, social):**
- **Perché Ulisse:** confronto qualitativo con il prato inglese (acqua, terreni calcarei e salini, calpestio, frequenza dei tagli, taglio basso senza effetto secco) in tabella; limiti onesti (pieno sole, irrigazione sopra i 20 m²); storia della varietà ("anni di esperimenti su terreni impervi e con acqua di qualità scadente").
- **Come si pianta:** passi per prato nuovo e per rinforzo, sesto di 20 piantine al m², "cura stagione per stagione" con 4 card. Commento `DATO DA CONFERMARE` sul periodo d'impianto.
- **Risultati:** griglia prima/dopo con le immagini `PROVV-` e una sezione recensioni con stato vuoto: "Le prime recensioni arriveranno con i primi ordini sul sito".
- **FAQ:** almeno 10 domande, tra cui ombra, cani, mare e salsedine, quanto ci mette a coprire, rinforzo di un prato esistente, spedizione lunedì e martedì, assenza alla consegna, irrigazione, taglio, rivenditori. Accordion `<details>`.
- **Contatti:** recapiti segnaposto, form contatto e form `id="preventivo"` per la posa (m², località, foto opzionale). L'invio è simulato: mostra un messaggio di conferma.
- **Legale:** ancore `#privacy`, `#condizioni`, `#spedizioni-resi`, con testo segnaposto marcato "da far redigere al consulente". In `#spedizioni-resi` va indicato che il recesso per piante vive è da verificare con il consulente.

- [ ] **Step 1: Implementa le pagine.**
- [ ] **Step 2: Verifica link.** Script Playwright che visita ogni pagina e controlla che tutti gli `<a href>` interni rispondano 200 e che la console sia senza errori.
- [ ] **Step 3: Screenshot** a 390 e 1440 px di ogni pagina, ispettore.
- [ ] **Step 4: Commit** `feat: pagine di contenuto`

---

### Task 9: Rivenditori e area riservata (mockup)

**Files:**
- Create: `prototipo/rivenditori.html`, `prototipo/area-rivenditori.html`, `prototipo/assets/js/rivenditori-ui.js`, `prototipo/assets/js/rivenditori-data.js`

**Interfaces:**
- Consumes: `creaCarrello({ canale: 'b2b' })`, `CONFIG.scaglioniB2B`, `CONFIG.minimoB2B`
- Produces: `RIVENDITORI` (export di `rivenditori-data.js`): `Array<{ nome, citta, provincia, regione, tipo }>`. Contiene 3 voci di esempio con `nome: 'Esempio — …'`; i dati reali arriveranno dal cliente.

**`rivenditori.html`:**
- sezione "Perché diventare rivenditore" (margini, materiale marketing, prodotto unico);
- form "Diventa rivenditore": ragione sociale, P.IVA (11 cifre), tipo attività, regione, email, telefono, codice SDI o PEC. Invio simulato con stato "Richiesta inviata: ti ricontattiamo dopo la verifica";
- "Trova un rivenditore": filtro per regione sui dati di `RIVENDITORI`. Se nessun risultato: "Ancora nessun rivenditore qui — diventa il primo della tua zona" con link al form.

**`area-rivenditori.html` (`.woocommerce-MyAccount`):**
- login finto (qualsiasi email e password non vuote, flag in `sessionStorage`);
- dopo il login: listino a scaglioni, ordine rapido con quantità (sotto `minimoB2B` errore "Ordine minimo 10 seminiere"), riepilogo con il carrello `b2b`, "Invia ordine" simulato, area download con file segnaposto (schede, foto, cartellonistica);
- logout;
- banner "Prototipo".

- [ ] **Step 1: Implementa.**
- [ ] **Step 2: Verifica in Playwright.**

| Azione | Risultato atteso |
|---|---|
| P.IVA `123` | errore sul campo |
| Regione senza rivenditori | messaggio "diventa il primo della tua zona" |
| Login e quantità `5` | errore "Ordine minimo 10 seminiere" |
| Quantità `50` | prezzo unitario 13,50 € |
| Carrello B2B | separato da quello B2C (il carrello pubblico resta invariato) |

- [ ] **Step 3: Screenshot** a 390 e 1440 px, ispettore.
- [ ] **Step 4: Commit** `feat: rivenditori e area riservata mockup`

---

### Task 10: "Vivi ora il tuo prato" — AR 3D + simulazione su foto

**Files:**
- Create: `tools/genera-prato-3d.mjs`, `prototipo/assets/3d/prato-ulisse.glb`, `prototipo/assets/vendor/model-viewer.min.js`, `prototipo/vivi-il-tuo-prato.html`, `prototipo/assets/js/omografia.js`, `prototipo/assets/js/simulatore-foto.js`, `prototipo/assets/img/PROVV-texture-prato.webp`
- Modify: `prototipo/index.html` (CTA nella sezione `hero` o `prima-dopo`), `prototipo/prato.html` (CTA sotto la galleria), `package.json` (devDependency `@gltf-transform/core`, script `"prato3d": "node tools/genera-prato-3d.mjs"`)
- Test: `tests/omografia.test.mjs`

**Interfaces:**
- Produces:
  - `calcolaOmografia(src: [[x,y]×4], dst: [[x,y]×4]) -> number[9]` (matrice 3×3 row-major, `h[8] = 1`, risolta come sistema lineare 8×8 con eliminazione di Gauss);
  - `applicaOmografia(h: number[9], [x,y]) -> [x,y]`;
  - `montaSimulatore(root: HTMLElement) -> void` su `[data-simulatore]`.

**Modello 3D provvisorio (`genera-prato-3d.mjs`):**
- tappeto di 2×2 m (unità in metri, origine al centro, Y in alto);
- base: piano marrone terra di 2×2 m;
- sopra: circa 8.000 fili d'erba, ognuno un triangolo affusolato alto 4–7 cm e largo alla base 2–3 mm, con inclinazione e rotazione casuali (seed fisso);
- colore per vertice dal verde scuro alla base `#1f5c1a` al verde intenso in punta `#4caf2e` (PROVVISORIO, da allineare a `docs/direzione-visiva.md`);
- materiale double-sided, roughness 0.8;
- output GLB sotto 1,5 MB.

**Pagina `vivi-il-tuo-prato.html` (sezioni):**
- `intro`: titolo "Vivi ora il tuo prato" e una riga di spiegazione.
- `ar`: `<model-viewer src="assets/3d/prato-ulisse.glb" ar ar-modes="webxr scene-viewer quick-look" ar-placement="floor" ar-scale="auto" camera-controls touch-action="pan-y" shadow-intensity="1">`, con slot `ar-button` personalizzato "Mettilo nel tuo giardino". Se `canActivateAR` è falso dopo il `load`, il bottone AR si nasconde e compare il messaggio "Apri questa pagina dal telefono per vederlo in AR — oppure prova con una foto qui sotto". Il viewer 3D resta comunque esplorabile con mouse e dito.
- `foto` (`[data-simulatore]`), in 4 passi visibili:
  1. "Scatta o carica una foto" (`<input type="file" accept="image/*" capture="environment">`);
  2. "Tocca i 4 angoli della zona": 4 maniglie trascinabili, iniziali a trapezio centrato in basso;
  3. anteprima live;
  4. "Salva" (`canvas.toBlob` → download `mio-prato-ulisse.jpg`) e "Condividi" (`navigator.share({ files })`, visibile solo se `navigator.canShare` lo accetta).

  Rendering su `<canvas>` 2D: per ogni pixel del bounding box del quad si applica l'omografia inversa (dst → coordinate texture, con tiling della texture ogni 1 unità = mezzo quadrato del quad) e si fa il blend con la luminanza originale della foto (`colore_texture × (0.6 + 0.8 × lum_foto)`, clamp a 255), così luci e ombre restano. La foto va ridimensionata a lato lungo 1600 px prima di elaborarla. Testo fisso: "La tua foto resta sul tuo telefono: non viene caricata da nessuna parte".
- `cta`: "Quanti m² sono? Calcola il tuo prato" → `prato.html#calcolatore`.

- [ ] **Step 1: Scrivi il test che fallisce**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcolaOmografia, applicaOmografia } from '../prototipo/assets/js/omografia.js';
const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `${a} vs ${b}`));
const sq = [[0,0],[1,0],[1,1],[0,1]];

test('identità', () => {
  const h = calcolaOmografia(sq, sq);
  close(applicaOmografia(h, [0.3, 0.7]), [0.3, 0.7]);
});
test('mappa gli angoli del trapezio', () => {
  const dst = [[100,400],[500,400],[420,250],[180,250]];
  const h = calcolaOmografia(sq, dst);
  sq.forEach((p, i) => close(applicaOmografia(h, p), dst[i]));
});
test('inversa riporta al punto di partenza', () => {
  const dst = [[100,400],[500,400],[420,250],[180,250]];
  const hInv = calcolaOmografia(dst, sq);
  sq.forEach((p, i) => close(applicaOmografia(hInv, dst[i]), p));
});
test('quad degenere (3 punti allineati) lancia errore', () => {
  assert.throws(() => calcolaOmografia(sq, [[0,0],[1,0],[2,0],[0,1]]), /degenere/);
});
```

- [ ] **Step 2: `npm test` → FAIL**
- [ ] **Step 3: Implementa `omografia.js`.** Prima controlla src e dst: se una qualunque terna di punti ha area del triangolo `< 1e-6 × (area del bounding box)`, lancia `new Error('Quad degenere')`. Poi Gauss con pivot parziale (stesso errore se il pivot è sotto `1e-10`). Nell'interfaccia del simulatore questo errore si traduce in "Sposta gli angoli: la zona non è valida".
- [ ] **Step 4: `npm test` → PASS**
- [ ] **Step 5: Modello e vendor.** `npm i -D @gltf-transform/core`, poi `npm run prato3d`, poi verifica che `assets/3d/prato-ulisse.glb` esista e sia sotto 1,5 MB. Scarica l'ultima release di `@google/model-viewer` (licenza Apache-2.0, `dist/model-viewer.min.js`) in `assets/vendor/` con il file `LICENSE` accanto.
- [ ] **Step 6: Texture.** Genera con ChatGPT o Canva una texture di prato seamless 1024×1024, vista dall'alto, fili sottili verde intenso, e salvala come `PROVV-texture-prato.webp`.
- [ ] **Step 7: Pagina, simulatore e CTA** in home e prodotto.
- [ ] **Step 8: Verifica desktop con Playwright.**

| Azione | Risultato atteso |
|---|---|
| Apertura della pagina | il viewer 3D carica il GLB senza errori in console; su desktop il bottone AR è nascosto e compare il messaggio "Apri questa pagina dal telefono" |
| Caricamento di una foto di prova (`tests/fixtures/giardino.jpg`, da aggiungere) | compaiono le 4 maniglie e l'anteprima mostra il prato nel trapezio |
| Trascinamento di una maniglia | l'anteprima si aggiorna |
| Tre maniglie allineate | messaggio "Sposta gli angoli" |
| Clic su "Salva" | parte il download di `mio-prato-ulisse.jpg` |

  Screenshot a 390 e 1440 px.
- [ ] **Step 9: Verifica su telefono (con il referente del progetto).** Serve un link HTTPS temporaneo verso il prototipo. **Chiedere l'ok prima di esporre il prototipo online.** il referente prova su iPhone (Quick Look) e su Android (Scene Viewer): il tappeto si appoggia sul pavimento in scala realistica e si può ridimensionare. Annotare l'esito in `docs/consegna-prototipo.md`.
- [ ] **Step 10: Commit** `feat: vivi ora il tuo prato (AR + foto)`

---

### Task 11: Rifinitura finale e consegna

**Files:**
- Modify: tutti i file necessari
- Create: `docs/consegna-prototipo.md`

- [ ] **Step 1: Ciclo look-and-fix completo** della skill `design-taste-frontend` su tutte le pagine (390, 768, 1440 px), con correzione di quanto segnalato.
- [ ] **Step 2: Accessibilità e motion.** Navigazione da tastiera su menu, calcolatore, slider e checkout. Con `emulateMedia({ reducedMotion: 'reduce' })` nessuna animazione. Contrasti AA.
- [ ] **Step 3: Prestazioni.** LCP sotto 2,5 s su home e prodotto con throttling 4G; peso della home sotto 1,5 MB.
- [ ] **Step 4: `npm test`** → tutti PASS. Ripeti il crawl dei link del Task 8 su tutte le pagine (inclusa `vivi-il-tuo-prato.html`): 0 errori.
- [ ] **Step 5: `docs/consegna-prototipo.md`.** Come avviarlo, elenco dei valori PROVVISORI da `config.js`, immagini `PROVV-` da sostituire, domande aperte per il cliente (spec §9), mappa pagina → template WooCommerce per la fase 2.
- [ ] **Step 6: Commit** `chore: rifinitura e note di consegna`
