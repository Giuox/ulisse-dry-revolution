"""Sostituisce le foto provvisorie con quelle dei giardini del cliente.
Mappa: (file, nome PROVV, alt attuale) -> (nuovo nome in giardini/, nuovo alt). Uso una tantum, rieseguibile."""
import re, pathlib
from PIL import Image

DIM = {p.stem: Image.open(p).size for p in pathlib.Path('prototipo/assets/img/giardini').glob('*.webp') if not p.stem.endswith('-640')}

M = {
 # home
 ('prototipo/index.html', 'erba-rugiada', "Fili d'erba sottili con gocce di rugiada al sole del mattino"): ('piscina-muretto', 'Giardino con piscina e prato Ulisse, tra muretti a secco e ulivi'),
 ('prototipo/index.html', 'fili-controluce', "Fili d'erba verde intenso in controluce", 'data'): ('piscina-ulivi', 'Prato Ulisse attorno a una piscina, con ulivi e muretti a secco'),
 ('prototipo/index.html', 'vivaio-seminiere', 'Piantine in seminiera sotto la luce di un vivaio'): ('taglio-piscina', 'Taglio del prato Ulisse a bordo piscina'),
 ('prototipo/index.html', 'fili-controluce', "Fili d'erba verde intenso in controluce", 'src'): ('giardino-ulivo', 'Prato Ulisse fitto attorno a un ulivo'),
 ('prototipo/index.html', 'erba-rugiada', 'Prato fitto con gocce di rugiada'): ('giardino-albero', 'Prato Ulisse chiuso e fitto in un giardino privato'),
 ('prototipo/index.html', 'erba-rugiada', ''): ('piscina-portico', ''),
 # prodotto
 ('prototipo/prato.html', 'erba-rugiada', 'Prato fitto e sottile con gocce di rugiada al sole'): ('piscina-portico', 'Prato Ulisse tra piscina e portico, foglia sottile e verde intenso'),
 ('prototipo/prato.html', 'fili-controluce', 'Fili sottili in controluce'): ('taglio-piscina', 'Taglio del prato Ulisse'),
 # pagine di contenuto (corpi)
 ('tools/corpi/perche-ulisse.html', 'fili-controluce', "Fili d'erba sottili in controluce"): ('piscina-ulivi', 'Prato Ulisse attorno a una piscina tra ulivi e muretti a secco'),
 ('tools/corpi/perche-ulisse.html', 'erba-rugiada', 'Prato con rugiada al sole del mattino'): ('giardino-vialetto', 'Prato Ulisse lungo un vialetto, in pieno sole'),
 ('tools/corpi/come-si-pianta.html', 'erba-rugiada', 'Prato che si chiude'): ('giardino-giovane', 'Prato Ulisse giovane che si sta chiudendo, con il tubo di irrigazione'),
 ('tools/corpi/risultati.html', 'erba-rugiada', 'Prato fitto con rugiada'): ('piscina-terrazza', 'Prato Ulisse attorno a una piscina, visto dalla terrazza'),
 ('tools/corpi/contatti.html', 'erba-rugiada', 'Prato con rugiada'): ('piscina-villette', 'Prato Ulisse attorno a una piscina in un giardino privato'),
 ('tools/corpi/faq.html', 'erba-rugiada', 'Prato con rugiada'): ('giardino-albero', 'Prato Ulisse in un giardino privato'),
 ('tools/corpi/rivenditori.html', 'erba-rugiada', 'Prato fitto'): ('piscina-muretto', 'Prato Ulisse attorno a una piscina con muretto a secco'),
 ('tools/corpi/vivi-il-tuo-prato.html', 'erba-rugiada', ''): ('piscina-ulivi', ''),
}

tag = re.compile(r'<img\b[^>]*>')
def attr(t, a):
    m = re.search(rf'\s{a}="([^"]*)"', t); return m.group(1) if m else None

conteggio = {k: 0 for k in M}
for f in sorted({k[0] for k in M}):
    p = pathlib.Path(f); s = p.read_text(encoding='utf-8')
    def rep(m):
        t = m.group(0)
        src = attr(t, 'src') or attr(t, 'data-src') or ''
        mm = re.search(r'PROVV-([a-z-]+?)\.webp', src)
        if not mm: return t
        nome, alt, modo = mm.group(1), attr(t, 'alt') or '', 'data' if attr(t, 'data-src') else 'src'
        key = next((k for k in ((f, nome, alt, modo), (f, nome, alt)) if k in M), None)
        if not key: return t
        nuovo, nalt = M[key]; conteggio[key] += 1
        w, h = DIM[nuovo]
        t = t.replace(f'assets/img/PROVV-{nome}-640.webp', f'assets/img/giardini/{nuovo}-640.webp').replace(f'assets/img/PROVV-{nome}.webp', f'assets/img/giardini/{nuovo}.webp')
        t = re.sub(r'\salt="[^"]*"', f' alt="{nalt}"', t)
        t = re.sub(r'\swidth="\d+"', f' width="{w}"', t); t = re.sub(r'\sheight="\d+"', f' height="{h}"', t)
        return t
    s2 = tag.sub(rep, s)
    if f in ('prototipo/index.html', 'prototipo/prato.html'):
        nuovo = 'piscina-muretto' if 'index' in f else 'piscina-portico'
        s2 = s2.replace('assets/img/PROVV-erba-rugiada-640.webp', f'assets/img/giardini/{nuovo}-640.webp').replace('href="assets/img/PROVV-erba-rugiada.webp"', f'href="assets/img/giardini/{nuovo}.webp"').replace('assets/img/PROVV-erba-rugiada.webp 1024w', f'assets/img/giardini/{nuovo}.webp 1024w')
    p.write_text(s2, encoding='utf-8', newline='\n')
mancanti = [k for k, n in conteggio.items() if n == 0]
print('sostituzioni:', sum(conteggio.values()), '| non trovate:', mancanti)
