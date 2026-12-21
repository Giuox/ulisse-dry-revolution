import json, secrets, os
OUT = r'C:/Users/vernu/UlisseDryRevolution/prototipo/_tmp'
U = 'https://vivaitorrerosadagarden.com/wp-content/uploads/2026/12/'
M = json.load(open(r'C:/Users/vernu/AppData/Local/Temp/claude/s/727190737746/scratchpad/wp-upload.json'))
WA = 'https://wa.me/393487782498?text=Ciao%2C%20vorrei%20prenotare%20delle%20piante'
MAPS = 'https://www.google.com/maps/search/?api=1&query=Vivai+Torre+Rosada+Garden+Contrada+Papazza+Scicli'
PROD = '/prodotto/prato-ulisse/'

def i(): return secrets.token_hex(4)[:7]
def box(cls, *els, row=False):
    return {"id": i(), "elType": "container", "isInner": False,
            "settings": {"content_width": "full", "css_classes": cls, "flex_direction": "row" if row else "column"},
            "elements": list(els)}
def w(t, s, cls=""):
    if cls: s["_css_classes"] = cls
    return {"id": i(), "elType": "widget", "widgetType": t, "settings": s, "elements": []}
def h(txt, lv="h2", cls=""): return w("heading", {"title": txt, "header_size": lv}, cls)
def p(html, cls=""): return w("text-editor", {"editor": html}, cls)
def img(key, cls=""):
    mid, url = M[key]
    return w("image", {"image": {"url": url, "id": mid}, "image_size": "full"}, cls)
def btn(txt, url, cls=""): return w("button", {"text": txt, "link": {"url": url, "is_external": "", "nofollow": ""}}, cls)
def sc(code): return w("shortcode", {"shortcode": code})
def faq(items): return w("accordion", {"tabs": [{"_id": i(), "tab_title": q, "tab_content": a} for q, a in items]})


# ---------- Pagine in stile chiaro (linee guida del cliente: giardinilogici.com) ----------
SCEGLI = '/scegli-il-tuo-prato/'
DIMORA = '/messa-a-dimora/'
FAQ = '/domande-frequenti/'
WA_POSA = 'https://wa.me/393487782498?text=Ciao%2C%20vorrei%20un%20consiglio%20sul%20prato%20Ulisse'

def lista(righe):
    return p("<ul>" + "".join(f"<li><strong>{a}</strong> <span>{b}</span></li>" for a, b in righe) + "</ul>", "vtr-scheda")

SCHEDA_ULISSE = [
    ("Acqua", "Poca, meno del prato inglese"),
    ("Calpestio", "Resistente, anche agli animali"),
    ("Manutenzione", "Bassa, cresce lentamente"),
    ("Esposizione", "Pieno sole"),
    ("Terreno", "Anche calcareo e salino"),
]

visita = box("vtr-visita",
    box("vtr-visita-testo vtr-entra",
        h("Dove siamo"),
        p('<p>Contrada Papazza, 97018 Scicli (RG)</p><p><a href="tel:+393487782498">+39 348 778 2498</a> · <a href="https://wa.me/393487782498">WhatsApp</a></p><p><a href="mailto:vivaitorrerosadagarden@gmail.com">vivaitorrerosadagarden@gmail.com</a></p>'),
        btn("Apri in Maps", MAPS)),
    box("vtr-visita-foto", img("palme")), row=True)

CAT = [("Piante fiorite","piante-fiorite","fiorite"),("Siepi","siepi","siepi"),("Sempreverdi","sempreverdi","sempreverdi"),
       ("Piante da frutto","piante-da-frutto","frutto"),("Aromatiche","piante-aromatiche","aromatiche"),("Rampicanti","rampicanti","rampicanti"),
       ("Bordure","bordure","bordure"),("Piante grasse","piante-grasse","grasse"),("Da appartamento","piante-da-appartamento","appartamento"),
       ("Piante strane","piante-strane","strane"),("Composizioni regalo","composizioni-regalo","regalo"),("Terricci e concimi","terricci-concimi-semi","terricci")]
def carta(nome, slug, key):
    url = f"/categoria-prodotto/{slug}/"
    return box("vtr-carta", img(key), w("heading", {"title": nome, "header_size": "h3", "link": {"url": url, "is_external": "", "nofollow": ""}}))

FAQ_ULISSE = [
    ("Perché scegliere il prato Ulisse?", "<p>Ha bisogno di meno acqua del prato inglese e cresce lentamente, quindi si taglia meno. Regge caldo, siccità e calpestio, anche degli animali, e non teme i terreni calcarei e salini.</p>"),
    ("Quante seminiere mi servono?", f"<p>Ogni seminiera ha 84 piantine radicate e se ne mettono 20 per metro quadro: una seminiera copre circa 4 m². Nella <a href=\"{PROD}\">scheda del prato</a> scegli i metri quadri e le seminiere le calcoliamo noi.</p>"),
    ("Va bene in un giardino all'ombra?", f"<p>No. Ulisse vuole pieno sole e all'ombra non cresce bene. Se il tuo giardino è in ombra <a href=\"{WA_POSA}\">scrivici</a> prima di comprare.</p>"),
    ("Serve l'impianto di irrigazione?", "<p>Sopra i 20 m² consigliamo un impianto di irrigazione professionale. Nelle prime settimane dopo la posa le piantine vanno annaffiate con regolarità.</p>"),
    ("Posso rinforzare il prato che ho già?", "<p>Sì. Ulisse si può piantare anche in un prato esistente, che col tempo viene sostituito.</p>"),
]
FAQ_SPEDIZIONI = [
    ("Quando spedite?", "<p>Il lunedì e il martedì, così le piantine non restano ferme nel weekend in un magazzino.</p>"),
    ("Spedite anche le altre piante?", "<p>No, spediamo solo il prato Ulisse. Le altre piante si prenotano e si ritirano in vivaio a Scicli.</p>"),
]
FAQ_VIVAIO = [
    ("Come prenoto le altre piante?", '<p>Scrivi su <a href="https://wa.me/393487782498">WhatsApp</a> o chiama il 348 778 2498. Ti diciamo se la pianta c\'è e quando passare.</p>'),
    ("Vendete terricci e concimi?", '<p>Sì, e anche semi. <a href="/categoria-prodotto/terricci-concimi-semi/">Vedi in negozio</a>.</p>'),
    ("Fate giardini?", '<p>Sì, giardinaggio e realizzazione di giardini. <a href="/servizi/">Vedi i servizi</a>.</p>'),
    ("Dove siete?", f'<p>In contrada Papazza, 97018 Scicli (RG). <a href="{MAPS}">Apri in Maps</a></p>'),
]

home = [
    box("vtr-hero",
        img("piscina-ulivi-1600", "vtr-hero-foto"),
        box("vtr-hero-testo vtr-entra",
            h("Vivai Torre Rosada Garden", "h1"),
            p("<p>Vivaio a Scicli · Prato Ulisse a metri quadri</p>"),
            box("vtr-azioni-riga", btn("Scopri il prato Ulisse", PROD, "vtr-btn-giallo"), btn("Negozio", "/negozio/", "vtr-link"), row=True))),
    box("vtr-sez vtr-vant",
        box("vtr-vant-lista",
            h("Perché Ulisse"),
            box("vtr-vant-voce", h("Meno acqua", "h3"), p("<p>Ha bisogno di meno acqua del classico prato inglese.</p>"), img("ulisse-prato", "vtr-vant-mobile")),
            box("vtr-vant-voce", h("Meno tagli", "h3"), p("<p>Cresce lentamente. Si può tagliare molto basso senza l'effetto secco.</p>"), img("giardino-vialetto", "vtr-vant-mobile")),
            box("vtr-vant-voce", h("Resistente", "h3"), p("<p>Regge caldo, siccità e calpestio, anche degli animali. Non teme i terreni calcarei e salini.</p>"), img("piscina-muretto", "vtr-vant-mobile"))),
        box("vtr-vant-foto", img("ulisse-prato"), img("giardino-vialetto"), img("piscina-muretto")), row=True),
    box("vtr-sez vtr-centro vtr-entra",
        p("<p>Ulisse si vende a metri quadri: scegli la superficie da coprire e le seminiere le calcoliamo noi. Prima di comprare controlla che il giardino sia in pieno sole.</p>"),
        btn("Scegli il tuo prato", SCEGLI)),
    box("vtr-sez vtr-prato",
        box("vtr-prato-foto vtr-entra", img("seminiere")),
        box("vtr-prato-dati vtr-entra",
            h("Prato Ulisse"),
            h("Da 22,00 €", "p", "vtr-prezzo"),
            p("<p>4 m² · una seminiera da 84 piantine radicate</p>", "vtr-prezzo-nota"),
            lista(SCHEDA_ULISSE),
            box("vtr-azioni-riga", btn("Acquista", PROD), btn("Come si pianta", DIMORA, "vtr-link"), row=True)), row=True),
    box("vtr-sez",
        box("vtr-titolo-sez vtr-centro vtr-entra", h("Il vivaio"), p("<p>Le altre piante si prenotano su WhatsApp e si ritirano in contrada Papazza.</p>")),
        box("vtr-cat", *[carta(*c) for c in CAT])),
    box("vtr-sez vtr-chi",
        img("francesco"),
        box("vtr-chi-testo vtr-entra",
            h("Francesco"),
            p("<p>Sono Francesco, ho 43 anni, il mio vivaio è a Scicli. Sto costruendo un piccolo vivaio fatto solo di passione e dedizione, dove ogni pianta ha la sua storia e le sue origini.</p>"),
            btn("Chi siamo", "/chi-siamo/", "vtr-link")), row=True),
    box("vtr-sez vtr-punti",
        box("vtr-punto", h("Spedizione", "h3"), p("<p>Il prato Ulisse parte il lunedì e il martedì.</p>")),
        box("vtr-punto", h("Ritiro in vivaio", "h3"), p("<p>Le altre piante si ritirano a Scicli.</p>")),
        box("vtr-punto", h("Consigli per la posa", "h3"), p('<p>Francesco risponde su <a href="https://wa.me/393487782498">WhatsApp</a>.</p>')),
        box("vtr-punto", h("Coltivato a Scicli", "h3"), p("<p>Le seminiere le prepariamo in vivaio.</p>"))),
    box("vtr-sez vtr-faq",
        box("vtr-titolo-sez vtr-centro", h("Domande frequenti")),
        faq(FAQ_ULISSE[:3] + FAQ_SPEDIZIONI),
        box("vtr-centro", btn("Tutte le domande", FAQ, "vtr-link"))),
    visita,
]

scegli = [
    box("vtr-pagina-testa", h("Scegli il tuo prato", "h1"), p("<p>Sei cose da guardare nel tuo giardino prima di comprare.</p>")),
    box("vtr-sez vtr-passi",
        box("vtr-passo", h("Esposizione", "h3"), p("<p>Conta quante ore di sole diretto prende il prato. Ulisse vuole pieno sole.</p>")),
        box("vtr-passo", h("Clima", "h3"), p("<p>Pensa all'estate e all'inverno della tua zona: caldo, siccità, vento di mare.</p>")),
        box("vtr-passo", h("Uso", "h3"), p("<p>Un prato da guardare e un prato dove giocano bambini e animali hanno bisogni diversi.</p>")),
        box("vtr-passo", h("Irrigazione", "h3"), p("<p>Guarda se c'è un impianto. Per Ulisse sopra i 20 m² lo consigliamo.</p>")),
        box("vtr-passo", h("Terreno", "h3"), p("<p>Sabbioso, argilloso, calcareo o salino: cambia la preparazione e il drenaggio.</p>")),
        box("vtr-passo", h("Superficie", "h3"), p("<p>Misura lunghezza per larghezza. Con i metri quadri scegli quante seminiere servono.</p>"))),
    box("vtr-sez vtr-due",
        img("ulisse-prato"),
        box("vtr-entra",
            h("Prato Ulisse"),
            h("Da 22,00 €", "p", "vtr-prezzo"),
            lista(SCHEDA_ULISSE + [("Taglio", "Anche molto basso")]),
            box("vtr-azioni-riga", btn("Acquista a metri quadri", PROD), btn("Come si pianta", DIMORA, "vtr-link"), row=True)), row=True),
    box("vtr-sez",
        box("vtr-avvertenza vtr-centro",
            h("Giardino in ombra?", "h3"),
            p("<p>Ulisse non fa per te. Scrivi a Francesco e ti consiglia cosa mettere.</p>"),
            btn("Scrivi su WhatsApp", WA_POSA))),
    visita,
]

dimora = [
    box("vtr-pagina-testa", h("Messa a dimora", "h1"), p("<p>Come preparare il terreno e piantare le seminiere di Ulisse.</p>")),
    box("vtr-sez vtr-passi",
        box("vtr-passo", h("Pulisci l'area", "h3"), p("<p>Togli erbacce, resti del vecchio prato, sassi grossi e radici di gramigna.</p>")),
        box("vtr-passo", h("Lavora il terreno", "h3"), p("<p>Smuovi la terra in profondità, dove si può fino a 30 cm, così le radici scendono.</p>")),
        box("vtr-passo", h("Livella", "h3"), p("<p>Passa il rastrello e togli le buche dove l'acqua ristagnerebbe.</p>")),
        box("vtr-passo", h("Pianta", "h3"), p("<p>20 piantine per metro quadro, a circa 22 cm una dall'altra. La zolla va a filo del terreno: premi la terra intorno.</p>")),
        box("vtr-passo", h("Annaffia subito", "h3"), p("<p>Bagna bene appena finito. Nei primi giorni controlla che le zolle non si asciughino, senza lasciare acqua ferma.</p>")),
        box("vtr-passo", h("Le prime settimane", "h3"), p("<p>Annaffia con regolarità finché le piantine non si allargano. Sopra i 20 m² conviene l'impianto di irrigazione.</p>"))),
    box("vtr-sez",
        box("vtr-titolo-sez vtr-centro", h("Che terreno hai?")),
        box("vtr-passi vtr-tipi",
            box("vtr-passo", h("Soffice e drenante", "h3"), p("<p>Basta pulire, lavorare poco e livellare.</p>")),
            box("vtr-passo", h("Argilloso", "h3"), p("<p>Trattiene acqua e si indurisce: lavoralo e aggiungi sostanza organica.</p>")),
            box("vtr-passo", h("Sabbioso", "h3"), p("<p>L'acqua scende subito: un ammendante organico aiuta a trattenerla.</p>")),
            box("vtr-passo", h("Compatto o di riporto", "h3"), p("<p>Lavoralo in profondità e togli i detriti, così l'acqua defluisce.</p>")),
            box("vtr-passo", h("Calcareo o salino", "h3"), p("<p>Ulisse lo tollera: resta da pulire, lavorare e livellare.</p>")),
            box("vtr-passo", h("Non sai che terreno hai?", "h3"), p(f'<p>Manda una foto a Francesco su <a href="{WA_POSA}">WhatsApp</a>.</p>')))),
    box("vtr-sez vtr-due",
        img("terricci"),
        box("vtr-entra",
            h("Terricci e concimi"),
            p("<p>Non sempre servono: spesso basta lavorare bene il terreno. Se ti mancano, li trovi in vivaio.</p>"),
            box("vtr-azioni-riga", btn("Vedi in negozio", "/categoria-prodotto/terricci-concimi-semi/"), btn("Acquista Ulisse", PROD, "vtr-link"), row=True)), row=True),
    visita,
]

def gruppo(titolo, voci):
    return [h(titolo, "h2", "vtr-faq-gruppo"), faq(voci)]
domande = [
    box("vtr-pagina-testa", h("Domande frequenti", "h1")),
    box("vtr-sez vtr-faq",
        *gruppo("Prato Ulisse", FAQ_ULISSE),
        *gruppo("Spedizioni", FAQ_SPEDIZIONI),
        *gruppo("Vivaio", FAQ_VIVAIO)),
    visita,
]

chi = [
    box("vtr-pagina-testa", h("Chi siamo", "h1")),
    box("vtr-sez vtr-due",
        img("francesco"),
        box("vtr-entra", p("<p>Sono Francesco, ho 43 anni, il mio vivaio è a Scicli. Sono cresciuto tra la campagna e il paese, sempre immerso nella natura incontaminata. Finiti gli studi ho subito capito di avere un dono straordinario, quello di saper interagire con le piante, e i miei interessi sono andati verso la produzione di piante.</p><p>Mi si è aperto un mondo pazzesco e una fame insaziabile di sapere: ancora oggi continuo a imparare, e sarà così fino all'ultimo giorno della mia vita.</p><p>Sto costruendo un piccolo vivaio fatto solo di passione e dedizione, dove ogni pianta ha la sua storia e le sue origini. Qualunque cosa riguardi il verde e la natura mi appassiona, sono incontentabile.</p><p>Ho fatto della mia passione il mio lavoro.</p>"),
            btn("Vieni a trovarci", "/contatti/")), row=True),
    visita,
]

servizi = [
    box("vtr-pagina-testa", h("Servizi", "h1")),
    box("vtr-sez vtr-servizi",
        box("vtr-servizio", h("Vendita e prenotazione piante", "h3"), btn("Vai al negozio", "/negozio/", "vtr-link")),
        box("vtr-servizio", h("Produzione e vendita di prato", "h3"), btn("Acquista Ulisse", PROD, "vtr-link")),
        box("vtr-servizio", h("Fertilizzanti e terricci", "h3"), btn("Vedi in negozio", "/categoria-prodotto/terricci-concimi-semi/", "vtr-link")),
        box("vtr-servizio", h("Giardinaggio e realizzazione", "h3"), btn("Scrivici per un giardino", "https://wa.me/393487782498?text=Ciao%2C%20vorrei%20informazioni%20per%20un%20giardino", "vtr-link"))),
    box("vtr-sez",
        box("vtr-titolo-sez vtr-centro", h("Giardini con il prato Ulisse")),
        box("vtr-giardini-foto", img("piscina-villette"), img("giardino-albero"), img("piscina-terrazza"))),
    visita,
]

contatti = [box("vtr-pagina-testa", h("Contatti", "h1")), visita]

pagine = {"home": home, "chi": chi, "servizi": servizi, "contatti": contatti, "scegli": scegli, "dimora": dimora, "domande": domande}
os.makedirs(OUT, exist_ok=True)
for k, v in pagine.items():
    json.dump(v, open(os.path.join(OUT, f"{k}.json"), "w", encoding="utf-8"), ensure_ascii=False)
print({k: len(json.dumps(v)) for k, v in pagine.items()})

# ---------- Prodotto Ulisse: venduto a metri quadri ----------
import math
desc = f"""<section class="vtr-desc-largo"><h2>Il prato Ulisse</h2><p>Una graminacea vera, coltivata nel nostro vivaio a Scicli. Foglia sottile come un capello, di un verde intenso.</p></section>
<section><h2>Perché sceglierlo</h2><ul>
<li><strong>Meno acqua</strong>Ha bisogno di meno acqua del classico prato inglese.</li>
<li><strong>Meno tagli</strong>Cresce lentamente, quindi nei mesi di crescita si taglia meno.</li>
<li><strong>Taglio basso</strong>Si può tagliare molto basso senza l'effetto secco della maggior parte dei prati.</li>
<li><strong>Resistente</strong>Regge caldo, siccità e calpestio, anche degli animali.</li>
<li><strong>Terreni difficili</strong>Non teme i terreni molto calcarei né l'alta salinità.</li></ul></section>
<section><h2>Prima di sceglierlo, verifica 2 cose</h2><ul>
<li><strong>Pieno sole</strong>Ulisse vuole sole diretto. Non è adatto ai giardini con troppa ombra.</li>
<li><strong>Irrigazione</strong>Sopra i 20 m² consigliamo un impianto di irrigazione professionale.</li></ul>
<p>Giardino in ombra? <a href="https://wa.me/393487782498?text=Ciao%2C%20vorrei%20un%20consiglio%20sul%20prato%20Ulisse">Scrivici prima di comprare</a>.</p></section>
<section><h2>Quanto copre una seminiera</h2><p>Una seminiera ha 84 piantine radicate. Se ne mettono 20 per metro quadro, quindi una seminiera copre circa 4 m².</p><ul>
<li>Piantine già radicate, pronte da trapiantare</li>
<li>Per un prato nuovo o per rinforzare un prato esistente, che col tempo viene sostituito</li></ul>
<a class="vtr-btn" href="/messa-a-dimora/">Come si pianta</a></section>
<section><h2>Come si sviluppa</h2><p>Dopo la posa le piantine radicano e si allargano, fino a chiudere il prato. Nelle prime settimane servono irrigazioni regolari, poi la gestione diventa più semplice.</p><p>I tempi dipendono dalla stagione, dal sole, dalla preparazione del terreno e da quante piantine metti per metro quadro.</p></section>
<section><h2>Cosa ricevi</h2><ul>
<li>Le seminiere da 84 piantine che servono per i metri quadri scelti</li>
<li>Piantine radicate, pronte per la messa a dimora</li>
<li>Indicazioni per la posa su WhatsApp</li></ul></section>
<section><h2>Spedizione</h2><p>Spediamo il lunedì e il martedì, così le piantine non restano ferme nel weekend in un magazzino.</p><p>Le altre piante del vivaio non si spediscono: si ritirano a Scicli.</p></section>
<section class="vtr-desc-largo"><h2>Hai dubbi?</h2><p>Francesco ti segue dalla preparazione del terreno alle prime settimane dopo la posa.</p><a class="vtr-btn" href="https://wa.me/393487782498?text=Ciao%2C%20vorrei%20un%20consiglio%20sul%20prato%20Ulisse">Scrivi su WhatsApp</a> <a class="vtr-btn" href="/domande-frequenti/">Domande frequenti</a></section>"""
short = "<p>Graminacea a basso consumo d'acqua, coltivata a Scicli. Scegli i metri quadri da coprire: le seminiere da 84 piantine le calcoliamo noi.</p>"
MQ = [4, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
var = []
for m in MQ:
    n = 1 if m == 4 else math.ceil(m / 4.2)
    var.append({"option": f"{m} m²", "seminiere": n, "price": f"{n*22:.2f}",
                "description": f"{n} {'seminiera' if n == 1 else 'seminiere'} · {n*84} piantine"})
prodotto = {"description": desc, "short_description": short, "options": [v["option"] for v in var], "variations": var}
json.dump(prodotto, open(os.path.join(OUT, "prodotto.json"), "w", encoding="utf-8"), ensure_ascii=False)
print([(v["option"], v["seminiere"], v["price"]) for v in var])
