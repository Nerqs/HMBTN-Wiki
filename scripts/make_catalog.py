#!/usr/bin/env python3
"""Gera src/data/catalog.json a partir de ferramentas/dados_itens.py (dados lidos do executável do jogo):
nomes oficiais (EN do disco americano, PT da tradução do ReFarmed), preços e gostos de cada pessoa.
uso: python scripts/make_catalog.py itens-dados.json"""
import json, sys
src = json.load(open(sys.argv[1], encoding='utf-8'))
CATS = [
    ('tool', list(range(1, 34)) + [55, 56, 57, 113, 114, 115, 116, 117, 118, 119, 120, 121, 109, 110, 131, 319, 320, 321]),
    ('seed', list(range(34, 55))),
    ('crop', list(range(65, 87))),
    ('forage', list(range(87, 96)) + [151, 251, 58, 62, 63, 64, 314, 315, 316, 317]),
    ('mineral', [96, 97, 98, 122, 123, 124, 312, 103]),
    ('animal', list(range(134, 151)) + [227, 228, 229, 230, 231, 232, 293, 104, 105, 132]),
    ('fish', [161, 162, 163, 237, 238, 239, 240, 241, 242, 125, 126, 127, 128, 129, 130]),
    ('ingredient', [165, 166, 167, 170, 171, 152, 153, 154, 200, 302]),
    ('drink', [155, 156, 157, 158, 159, 160, 169, 250, 252]),
    ('dish', list(range(172, 227)) + [243, 244, 245, 246, 253, 254, 255, 303]),
    ('gift', [247, 248, 249, 256, 323]),
    ('other', [33, 100, 101, 102, 111, 233, 234, 235, 236, 299, 300]),
]
cat_of = {}
for c, ids in CATS:
    for i in ids: cat_of.setdefault(i, c)
seen, out = set(), []
for i in sorted(cat_of):
    it = src[str(i)]
    key = (it['en'], cat_of[i])
    if key in seen or not it['en'] or '?' in it['en']: continue
    seen.add(key)
    out.append({'id': i, 'cat': cat_of[i], 'en': it['en'].rstrip('.'), 'pt': it['pt'].rstrip('.'), 'buy': it['buy'], 'sell': it['sell'], 'tastes': it['tastes']})
json.dump(out, open('src/data/catalog.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'itens no catálogo')
