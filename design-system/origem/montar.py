#!/usr/bin/env python3
"""Monta o index.html autocontido do Grimório (abre com duplo clique, sem servidor, e pode ser movido sozinho).

Lê o modelo origem/pagina.html e embute nele tokens.css, componentes.css, icons.js e as fontes (como data URI).
Depois de editar qualquer um desses arquivos, rode:  python3 origem/montar.py
Não precisa de nada além do Python 3."""
import base64, pathlib, re

R = pathlib.Path(__file__).resolve().parent.parent
ler = lambda p: (R / p).read_text(encoding='utf-8')

fontes = re.sub(r'url\("([^"]+\.ttf)"\)',
                lambda m: 'url("data:font/ttf;base64,' + base64.b64encode((R / 'fontes' / m.group(1)).read_bytes()).decode() + '")',
                ler('fontes/fontes.css'))
trocas = {
    '<link rel="stylesheet" href="fontes/fontes.css">': f'<style>\n{fontes}</style>',
    '<link rel="stylesheet" href="tokens.css">': f'<style>\n{ler("tokens.css")}</style>',
    '<link rel="stylesheet" href="componentes.css">': f'<style>\n{ler("componentes.css")}</style>',
    '<script src="icons.js"></script>': f'<script>\n{ler("icons.js")}</script>',
}
pagina = ler('origem/pagina.html')
for velho, novo in trocas.items():
    assert pagina.count(velho) == 1, f'não achei no modelo: {velho}'
    pagina = pagina.replace(velho, novo)
assert not re.search(r'(href|src)="(?!data:|#|https?:)[^"]*\.(css|js|ttf)"', pagina), 'sobrou arquivo externo'

aviso = '<!-- Gerado por origem/montar.py. Não edite este arquivo: edite tokens.css, componentes.css, icons.js ou origem/pagina.html e rode python3 origem/montar.py -->\n'
(R / 'index.html').write_text(pagina.replace('<html', aviso + '<html', 1), encoding='utf-8')
print('index.html gerado:', round((R / 'index.html').stat().st_size / 1024), 'KB')
