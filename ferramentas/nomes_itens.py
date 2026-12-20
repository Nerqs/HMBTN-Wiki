#!/usr/bin/env python3
"""Lê os nomes e descrições dos itens do A_FILE.BIN (banco de texto 3 = 6ª parte, 8 KB por item, texto em 0x1800).
uso: python nomes_itens.py PASTA_COM_A_FILE saida.json"""
import json, os, struct, sys
src, out = sys.argv[1], sys.argv[2]
A = open(os.path.join(src, 'A_FILE.BIN'), 'rb').read()
starts = struct.unpack_from('<6I', open(os.path.join(src, 'A_FILE.HDT'), 'rb').read())
MORE = {0x69: '-', 0x6C: '.', 0x8C: ',', 0x8D: "'", 0x62: '?', 0x63: '!', 0x66: ':', 0x71: '/', 0x6A: '(', 0x6B: ')', 0x8F: '%'}
def plain(g):
    s = []
    for h in g:
        if h == 0xFFFE: s.append('\n'); continue
        if h >= 0xFF00: break
        if h < 26: s.append(chr(65 + h))
        elif 0x20 <= h < 0x3A: s.append(chr(97 + h - 0x20))
        elif 0x40 <= h < 0x4A: s.append(chr(48 + h - 0x40))
        elif h == 0x0FFD: s.append(' ')
        elif h in (0x50, 0x51): s.append("'t" if h == 0x50 else "'s")
        elif h in MORE: s.append(MORE[h])
        else: s.append('{%X}' % h)
    return ''.join(s).strip()
res = {}
for i in range(1, 352):
    at = starts[5] + i * 0x2000 + 0x1800
    g = struct.unpack_from('<256H', A, at)
    t = plain(g)
    name, _, desc = t.partition('\n')
    res[i] = {'name': name, 'desc': ' '.join(desc.split())}
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(res))
