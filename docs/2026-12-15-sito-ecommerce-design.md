# Ulisse Dry Revolution — sito e-commerce B2C + B2B

Documento di progetto · 2026-12-15 · stato: bozza da approvare

## 1. Intento e perché

**Cliente:** Vivai Torre Rosada Garden, che ha selezionato la varietà e possiede il marchio "Ulisse Dry Revolution".

**Prodotto:** una graminacea vera, non sintetica. Si vende in seminiere da 84 alveoli con piantine radicate pronte da trapiantare. Una seminiera copre da 5 a 8 m², con un sesto di 20 piantine al m². Si usa per fare un prato nuovo oppure per rinforzare un prato esistente, che col tempo viene sostituito.

**Punti di forza:**
- serve meno acqua del prato inglese;
- tollera terreni calcarei e salini;
- regge caldo, siccità e calpestio, anche degli animali;
- cresce lentamente, quindi richiede meno tagli;
- si può tagliare molto basso senza effetto secco;
- ha un verde intenso.

**Limiti:**
- vuole pieno sole, non va bene all'ombra;
- sopra i 20 m² si consiglia l'irrigazione professionale.

**Oggi** si vende tramite Amazon e mondonaturashop.eu (store Mondonatura, 22–27 € a seminiera) e si promuove sui social di Torre Rosada. Il claim è "Il futuro per bellezza e resistenza".

**Perché il sito:** il marchio non ha una casa propria. Il sito deve essere il **sito ufficiale del marchio**, con due funzioni:
1. vendere direttamente ai privati (B2C);
2. reclutare e servire i rivenditori (B2B).

Lo stile deve essere futuristico e avanzato, coerente con "Revolution", ma facile da usare.

## 2. Pubblici

| Pubblico | Chi è | Cosa deve riuscire a fare |
|---|---|---|
| Privato (B2C) | proprietario di casa o villa, spesso in zone calde, siccitose o vicino al mare | capire se il prato fa per lui, calcolare quante seminiere servono, comprare, sapere quando arriva e come piantarlo |
| Rivenditore (B2B) | vivai, garden center, giardinieri, imprese del verde | chiedere di diventare rivenditore, vedere il listino riservato, ordinare a quantità, scaricare materiale marketing |
| Interessato senza acquisto online | chi preferisce comprare dal vivo | trovare il rivenditore più vicino |

## 3. Obiettivi, non-obiettivi, anti-obiettivi

**Obiettivi della v1**
- E-commerce B2C completo, con un calcolatore da m² a seminiere al centro dell'esperienza.
- Area rivenditori: richiesta di accesso, approvazione manuale, listino a scaglioni, ordini a quantità, area download.
- "Trova un rivenditore": mappa o elenco, che cresce man mano con la rete.
- Contenuti che vendono e riducono gli errori: perché Ulisse, come si pianta, cura stagione per stagione, risultati reali dei clienti, FAQ.
- Mobile-first, perché il traffico arriverà soprattutto dai reel social.
- SEO sulle ricerche reali: "prato che resiste alla siccità", "prato poca acqua", "prato per terreni salini o al mare", "alternativa al prato inglese".

**Non-obiettivi della v1** (eventuali fasi successive)
- Lingue diverse dall'italiano.
- Prenotazione della posa a domicilio con calendario. Nella v1 basta un modulo di richiesta preventivo per la posa.
- App mobile, abbonamenti, programma fedeltà.
- Blog editoriale esteso: nella v1 solo le guide essenziali.

**Anti-obiettivi** (il sito fallisce anche se tecnicamente funziona, se…)
- Sembra un sito "fatto con l'AI" o un template generico.
- Il futuristico rallenta o confonde: animazioni pesanti su mobile, pagina prodotto lenta (LCP oltre 2,5 s), navigazione da decifrare.
- Si vende a chi ha un giardino in ombra o a chi non sarà in casa alla consegna, con piante morte, resi e recensioni negative.
- Il rivenditore vede prezzi o condizioni da privato, oppure il privato vede il listino riservato.

## 4. Vincoli

- **Piante vive:** si spedisce solo lunedì e martedì, e la consegna va ricevuta al primo tentativo. Il sito deve dire chiaramente "quando parte e quando arriva", prima dell'acquisto e nel checkout.
- **Stagionalità dell'impianto:** il periodo migliore per piantare va confermato con il cliente (vedi §9). Influisce su comunicazione e promozioni.
- **Zone servite:** da confermare (isole comprese? estero?). Influisce sulle tariffe di spedizione.
- **Amazon e Mondonatura** restano canali attivi. Il sito non deve entrare in conflitto di prezzo senza una scelta esplicita del cliente.
- **Gestione quotidiana:** sarà il vivaio a usare il pannello (ordini, approvazione rivenditori, giacenze), quindi deve essere semplice.

## 5. Approcci considerati

| | Approccio | Pro | Contro |
|---|---|---|---|
| **A — scelto** | **Shopify con tema su misura** (Online Store 2.0) | pagamenti, spedizioni, fatture, pannello semplice per il vivaio; B2B gestibile (nativo o tramite app); collegabile ad Amazon e Meta; costi di manutenzione bassi | il design custom richiede lavoro sul tema; alcune funzioni B2B dipendono dal piano o da un'app |
| B | Headless: Next.js su Vercel + Shopify come motore | massima libertà visiva (3D, transizioni) | due sistemi da mantenere, costi più alti, il vivaio dipende dallo sviluppatore per ogni modifica; contrasta con "facile" |
| C | WordPress + WooCommerce + plugin B2B | plugin B2B economici | lento se l'hosting non è ottimo, manutenzione e sicurezza a carico nostro, aspetto futuristico più difficile da tenere leggero |

**Proposta iniziale: A.**

**Decisione del cliente (2026-12-15): C, WooCommerce, in due fasi.**
- **Fase 1 — prototipo HTML locale:** HTML, CSS e JS senza framework e senza build, apribile in locale. Si fanno tutte le pagine del §6 con contenuti e prezzi provvisori, il calcolatore funzionante, carrello e checkout simulati, e l'area rivenditori come mockup (login finto). Serve per far vedere e approvare look, testi e flussi.
- **Fase 2 — porting su WooCommerce:** tema custom (child di un tema leggero oppure tema a blocchi). Le pagine marketing diventano template. Carrello, checkout e account usano le pagine native di Woo, ristilizzate. Il B2B si fa con un plugin wholesale (es. B2BKing o Wholesale Suite), da scegliere in fase 2.

**Vincoli che il prototipo deve rispettare per il porting:**
- markup a sezioni indipendenti, ognuna diventerà un template-part o un blocco;
- classi e nomi in linea con le pagine Woo (prodotto, carrello, checkout, account), così lo stile si riusa;
- il calcolatore è un modulo JS autonomo, configurato da `data-` attributi (m²/seminiera, prezzi, scaglioni), riusabile tale e quale nel tema;
- niente dipendenze che WordPress caricherebbe male: font self-hosted, animazioni in CSS o JS leggero.

**Rischio da gestire:** WooCommerce è veloce solo con un hosting adeguato, cioè PHP recente, cache e niente hosting condiviso economico. Il requisito di LCP sotto 2,5 s si gioca lì.

## 6. Struttura del sito

Il menu principale ha al massimo 5 voci. La CTA unica e ricorrente è **"Calcola il tuo prato"**.

```
Home
├─ Il prato (pagina prodotto: seminiera singola + pacchetti per m²)
├─ Calcolatore (anche incorporato in home e nella pagina prodotto)
├─ Perché Ulisse (confronto con prato inglese: acqua, tagli, resistenza)
├─ Come si pianta (guida passo-passo + cura per stagione)
├─ Risultati (galleria prima/dopo di clienti reali, recensioni)
├─ Rivenditori
│   ├─ Diventa rivenditore (vantaggi + modulo di richiesta)
│   ├─ Trova un rivenditore (mappa/elenco)
│   └─ Area riservata (login → listino, ordini, download)
├─ FAQ
├─ Contatti / Richiedi preventivo posa
└─ Pagine legali (privacy, cookie, condizioni di vendita, spedizioni e resi per piante vive)
```

**Schizzo della home (mobile):**
```
┌─────────────────────────┐
│ ULISSE DRY REVOLUTION ☰ │
│                         │
│  [video macro foglia]   │
│  Il prato che beve      │
│  meno di quanto pensi.  │
│  [Calcola il tuo prato] │
├─────────────────────────┤
│  −XX% acqua │ sale ok   │  ← dati grandi, animati all'ingresso
│  calpestio  │ meno tagli│
├─────────────────────────┤
│  Quanti m²? [ 120 ]     │
│  Sole pieno? (●) sì     │
│  → 18 seminiere · € …   │
│  [Aggiungi al carrello] │
├─────────────────────────┤
│  Prima / dopo (slider)  │
│  Come si pianta (3 step)│
│  Sei un vivaio? →       │
└─────────────────────────┘
```

## 7. Funzioni chiave

**Calcolatore (B2C)**
- Chiede i m², oppure aiuta a misurarli con forme semplici (rettangolo, L).
- Chiede se il prato è nuovo o da rinforzare un prato esistente.
- Chiede l'esposizione al sole.
- Calcola le seminiere con arrotondamento per eccesso e propone il pacchetto più conveniente. Il sesto (5 o 8 m² a seminiera a seconda dei casi) va confermato con il cliente (vedi §9).
- Se la risposta è "ombra": avviso chiaro e niente CTA d'acquisto in evidenza.
- Sopra i 20 m²: consiglia l'irrigazione e propone il preventivo posa.

**Acquisto (B2C)**
- Seminiera singola più pacchetti a scaglioni.
- Nel prodotto e nel checkout, messaggio dinamico tipo "Ordina entro [giorno/ora] → parte lunedì [data]". Più il campo "Sarai in casa?" o note per il corriere.
- Pagamenti: carta, PayPal, Apple/Google Pay. Contrassegno da decidere.
- Email post-acquisto: istruzioni per l'arrivo, guida all'impianto, promemoria di cura.

**Rivenditori (B2B)**
- Modulo "Diventa rivenditore": ragione sociale, P.IVA, tipo di attività, zona.
- Approvazione manuale dal pannello.
- Account rivenditore: listino riservato a scaglioni, quantità minime, pagamento con bonifico o termini concordati.
- Area download: foto, video, schede, espositori/cartellonistica.
- I rivenditori approvati possono comparire su "Trova un rivenditore" (con consenso).

**"Vivi ora il tuo prato" (AR + foto)** — aggiunto il 2026-12-15, richiesta del referente del progetto

Obiettivo: far vedere al cliente il prato Ulisse a casa sua, e da lì portarlo al calcolatore.

- **Modalità principale, AR 3D.** Un tappeto di prato Ulisse in 3D, in scala reale (2×2 m), si appoggia sul terreno inquadrato. Il cliente può spostarlo, ruotarlo e ridimensionarlo. Funziona su iPhone con la AR nativa di Apple (Quick Look) e su Android con quella di Google (Scene Viewer/WebXR), senza installare app. Componente: `<model-viewer>` (open source, servito dal nostro sito).
- **Modalità alternativa, foto.** Il cliente scatta o carica una foto del giardino e tocca i 4 angoli della zona. Il prato viene applicato in prospettiva, mantenendo luci e ombre della foto. Il risultato si salva o si condivide (WhatsApp ecc.). Funziona su qualsiasi dispositivo, anche da desktop. **La foto resta sul dispositivo e non viene mai caricata**, e la pagina lo dice.
- Se il dispositivo non supporta l'AR, la pagina propone direttamente la modalità foto, più l'indicazione "apri questa pagina dal telefono".
- Alla fine di entrambe le modalità c'è la CTA "Calcola il tuo prato".
- Dove si trova: pagina dedicata, CTA in home e nella pagina prodotto. Non è nel menu principale (resta il limite di 5 voci).

**Scartato e rimandato:**
- prato "dipinto" sul video dal vivo: il riconoscimento del terreno da browser è inaffidabile, scartato;
- misura dei m² in AR: solo Android da browser, rimandata a una fase successiva.

**Vincoli:**
- l'AR richiede HTTPS sui telefoni, quindi i test reali si fanno con un link HTTPS temporaneo;
- il modello 3D nel prototipo è provvisorio; quello definitivo va prodotto con un aspetto fedele alla foglia sottile di Ulisse.

**Fiducia**
- Recensioni verificate.
- Galleria prima/dopo.
- Contenuti dai social di Torre Rosada (reel incorporati).

## 8. Direzione visiva

**Concetto:** "agritech" o biotech del verde, cioè un laboratorio che ha creato il prato del futuro. Non fantascienza.

**Elementi:**
- macro fotografia o video della foglia;
- dati grandi e precisi (acqua, resistenza) trattati come strumenti di misura;
- tipografia tecnica e pulita;
- palette verde profondo e verde vivo della foglia, con un neutro luminoso;
- micro-interazioni leggere: contatori, rivelazioni allo scroll, slider prima/dopo.

**Facile:**
- un solo percorso principale (calcola → compra);
- testi brevi, pulsanti grandi, leggibilità prima dell'effetto;
- animazioni disattivate con `prefers-reduced-motion` e leggere su mobile.

**Riferimenti tecnici:** il design segue la skill `design-taste-frontend` (direzione e controllo anti-template) con verifica su screenshot reali.

## 9. Decisioni ancora aperte (del cliente)

Saranno raccolte prima del piano esecutivo:
1. Hosting per WooCommerce (fase 2) e plugin B2B.
2. Dominio.
3. Zone di spedizione e tariffe; contrassegno sì o no.
4. Prezzi B2C sul sito rispetto ad Amazon/Mondonatura; listino B2B a scaglioni e minimi.
5. Periodo d'impianto consigliato e copertura reale per seminiera (5 o 8 m²: quando l'una, quando l'altra).
6. Dati verificabili per i claim (es. "% di acqua in meno") e materiale fotografico/video disponibile.
7. Chi gestisce ordini e approvazioni ogni giorno.

### Mie scelte dopo la revisione (correggibili)
- **Magazzino vivo:** gestione giacenze per lotto con stato "esaurito → lista d'attesa con avviso email", niente preordine nella v1.
- **Partenza a vuoto:** se al lancio non ci sono recensioni o rivenditori, la galleria usa i contenuti social di Torre Rosada e "Trova un rivenditore" diventa "Diventa il primo rivenditore della tua zona".
- **Fatturazione B2B:** il checkout rivenditori chiede ragione sociale, P.IVA, codice SDI o PEC.
- **Fuori stagione:** il sito avvisa sempre e non blocca mai l'acquisto; può proporre "spedizione a inizio stagione" se il cliente lo conferma.
- **Calcolo copertura:** il calcolatore legge il valore m²/seminiera da un'impostazione del tema, così si corregge senza toccare il codice.

## 10. Lasciato a chi costruisce

- Tema base di partenza, librerie di animazione, struttura delle sezioni del tema.
- App specifiche (recensioni, B2B se non nativo, mappa rivenditori), scelte su costo e qualità.
- Palette esatta, font, icone, purché nella direzione del §8.
- Testi definitivi, nel tono dei social di Torre Rosada: diretto, entusiasta, concreto.
