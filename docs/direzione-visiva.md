# Direzione visiva — Ulisse Dry Revolution

Estratta con la skill design-taste-frontend (direzione **One motif**, seed 719173694, settore physical-product).

## Idea

Sulla pagina, **la seminiera da 84 alveoli (griglia 12×7)** diventa **l'unico motivo**. Compare:
- in grande, tagliata dal bordo, nella hero;
- come forma dei bottoni e delle maschere delle foto, cioè il quadrato arrotondato dell'alveolo;
- come puntino degli elenchi;
- come banda che separa le due metà della pagina;
- come marchio costruito nel footer.

**Test del concorrente:** gli altri vendono rotoli o semi. La seminiera da 84 piantine è solo di Ulisse.

**La cosa viva:** il calcolatore. Inserisci i m² e le seminiere si riempiono, cella dopo cella, mentre il numero e il prezzo si aggiornano.

## Colore

Le proporzioni vengono dalla palette "Sheet and biro", i colori dal soggetto (foglia e terra). La palette originale aveva l'accento blu, sostituito dal verde della foglia.

| Ruolo | Valore | Uso |
|---|---|---|
| `--bg` | `#ffffff` | fondo di tutta la pagina |
| `--surface` | `#eef3ea` | tessere, input, accordion chiusi |
| `--ink` | `#0e1d10` | testo (verde quasi nero) |
| `--muted` | `#4f5d4c` | note secondarie (contrasto AA) |
| `--accent` | `#1d7a2c` | motivo in grande, bottone principale, link (bianco sopra: 5,4:1) |
| `--accent-ink` | `#ffffff` | testo sull'accento |
| `--leaf` | `#4fb33a` | solo celle "piene" del motivo, mai sotto testo |
| `--field-1` / `--field-1-ink` | `#0e1d10` / `#ffffff` | footer, tessera scura |
| `--soil` | `#7a5b3e` | celle vuote del motivo, accento del terreno |

## Tipografia

Un solo carattere: **General Sans** (Fontshare, licenza ITF Free Font License), self-hosted in `assets/fonts/`, pesi 400, 500 e 700.
- Display: 700, tracking −0.02em, interlinea 0.9, minuscolo normale (sentence case).
- Testo: 400, interlinea 1.45. Enfasi: 500.
- Cinque misure: `--step-small` 13–14px · `--step-body` 17–19px · `--step-lead` 20–26px · `--step-head` 32–64px · `--step-display` 56–150px.

## Forma

- **Alveolo:** quadrato con raggio pari al 22% del lato (`--r-cell: 22%`), usato per le celle del motivo e i puntini.
- **Raggio unico** per bottoni, foto e tessere: `--r: 14px`. È l'alveolo scalato e resta lo stesso su tutto il sito.
- Bottoni pieni, con un solo colore di riempimento. Nessuna ombra, gradiente, bordo sottile, etichetta sopra i titoli o monospace.

## Movimento

- **Firma:** crossfade lento della foto della hero (3 immagini, 1,6 s di dissolvenza, 6 s di pausa), fermo quando la scheda è nascosta.
- Ingresso a cascata (titolo, testo, immagine; 70 ms; salita di 24px).
- Riempimento delle celle del calcolatore.
- Feedback su tutti i controlli.
- Con `prefers-reduced-motion` resta solo il contenuto, senza spostamenti.

## Immagini

- Foto CC0 provvisorie (`assets/img/PROVV-*`, crediti in `assets/credits.json` e nel footer).
- Il prodotto è **disegnato** (seminiera SVG), mai simulato con una foto finta.
- Servono le foto reali di Torre Rosada per sostituirle.
