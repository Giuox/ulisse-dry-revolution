"""Genera una pagina del prototipo con head, header e footer comuni.
Uso: python tools/pagina.py <file-uscita> <titolo> <descrizione> <file-corpo> [script] [banner]"""
import sys, pathlib
out, titolo, desc, corpo = sys.argv[1:5]
script = sys.argv[5] if len(sys.argv) > 5 else 'assets/js/pagine.js'
banner = '<div class="proto-banner">Prototipo: nessun dato viene inviato.</div>\n' if len(sys.argv) > 6 else ''
body = pathlib.Path(corpo).read_text(encoding='utf-8')
html = f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{titolo} | Ulisse Dry Revolution</title>
<meta name="description" content="{desc}">
<link rel="icon" href="assets/img/logo.svg">
<link rel="preload" href="assets/fonts/general-sans-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/tokens.css"><link rel="stylesheet" href="assets/css/base.css"><link rel="stylesheet" href="assets/css/components.css"><link rel="stylesheet" href="assets/css/home.css"><link rel="stylesheet" href="assets/css/pagine.css">
</head>
<body>
{banner}<header class="site-header" data-partial="header"><noscript><nav class="noscript-nav container" aria-label="Menu"><a href="index.html"><strong>Ulisse Dry Revolution</strong></a> <a href="prato.html">Acquista</a> <a href="perche-ulisse.html">Perché Ulisse</a> <a href="come-si-pianta.html">Come si pianta</a> <a href="rivenditori.html">Rivenditori</a> <a href="contatti.html">Contatti</a> <a href="carrello.html">Carrello</a></nav></noscript></header>
<main id="contenuto">
{body}
</main>
<footer class="site-footer" data-partial="footer"></footer>
<script type="module" src="{script}"></script>
</body>
</html>
'''
pathlib.Path(out).write_text(html.replace('\r\n', '\n'), encoding='utf-8', newline='\n')
print('scritto', out)
