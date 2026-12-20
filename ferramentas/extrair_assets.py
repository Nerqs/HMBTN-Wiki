#!/usr/bin/env python3
"""Extrai imagens do Harvest Moon: Back to Nature (USA, SLUS-01115) a partir do A_FILE.BIN do próprio disco.
Baseado em 3ds/ui_art.c do port do 3DS (mesmos formatos e endereços).

uso: python extrair_assets.py PASTA_COM_A_FILE PASTA_DE_SAIDA
"""
import os, struct, sys
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
A = open(os.path.join(src, 'A_FILE.BIN'), 'rb').read()
HDT = open(os.path.join(src, 'A_FILE.HDT'), 'rb').read()
starts = struct.unpack_from('<6I', HDT)
w16 = lambda b, p: struct.unpack_from('<H', b, p)[0]
w32 = lambda b, p: struct.unpack_from('<I', b, p)[0]

def entries(b):
    """lista de (x, y, w, h, flags, inicio, tamanho) de um pacote 0D 10"""
    if b[0] != 0x0D or b[1] != 0x10: return []
    n, p, res = w16(b, 2), 4, []
    for _ in range(n):
        if p + 12 > len(b): break
        s = w32(b, p); fl, s = s >> 24, s & 0xFFFFFF
        x, y, w, h = struct.unpack_from('<4H', b, p + 4)
        res.append((x, y, w, h, fl, p + 12, s))
        p = p + 12 + ((s + 3) & ~3)
    return res

def decode(b, e):
    """bytes crus (w*2*h) de uma entrada"""
    x, y, w, h, fl, q, s = e
    total, raw, end = w * 2 * h, bytearray(), q + s
    if fl & 4: raw = bytearray(b[q:q + total])
    else:
        while len(raw) < total and q < end:
            c = b[q]
            if c < 128: raw += b[q + 1:q + 2] * c; q += 2
            else: raw += b[q + 1:q + 257 - c]; q += 257 - c
    raw = bytes(raw[:total]).ljust(total, b'\0')
    if fl & 8:
        o = bytearray(total)
        for i, v in enumerate(raw): o[(i % h) * w * 2 + i // h] = v
        raw = bytes(o)
    return raw

def rgba(c):
    if not c: return (0, 0, 0, 0)
    return ((c & 31) * 255 // 31, (c >> 5 & 31) * 255 // 31, (c >> 10 & 31) * 255 // 31, 255)

def palette(raw): return [rgba(c) for c in struct.unpack('<%dH' % (len(raw) // 2), raw)]

def img(raw, w, h, pal, bits):
    dots = raw if bits == 8 else [v >> s & 15 for v in raw for s in (0, 4)]
    wide = len(dots) // h
    im = Image.new('RGBA', (wide, h))
    im.putdata([pal[v] if v < len(pal) else (0, 0, 0, 0) for v in dots])
    return im

def save(im, *path, scale=1):
    p = os.path.join(out, *path); os.makedirs(os.path.dirname(p), exist_ok=True)
    if scale > 1: im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    im.save(p)

# ---- retratos (A_FILE parte 1, 6144 bytes cada, 8 bits) --------------------------------------
PEOPLE = {'karen': 11, 'ann': 37, 'elli': 53, 'mary': 84, 'popuri': 121, 'jeff': 0, 'sasha': 6, 'saibara': 19,
          'gray': 24, 'doug': 32, 'tim': 46, 'carter': 62, 'cliff': 67, 'basil': 74, 'anna': 79, 'barley': 94,
          'may': 99, 'thomas': 104, 'lillia': 109, 'rick': 114, 'duke': 130, 'manna': 136, 'ellen': 141,
          'gotz': 146, 'kai': 152, 'zack': 159, 'harris': 169, 'kano': 174, 'louis': 185, 'greg': 190,
          'stu': 200, 'won': 247, 'chef': 164, 'nappy': 237, 'timid': 242, 'hoggy': 222, 'staid': 217,
          'bold': 227, 'aqua': 232}
faces = 0
for face in range(0, 260):
    at = starts[1] + face * 6144
    b = A[at:at + 6144]
    es = entries(b)
    pal = next((e for e in es if e[3] == 1), None)
    pic = next((e for e in es if e[3] != 1), None)
    if not pal or not pic: continue
    im = img(decode(b, pic), pic[2], pic[3], palette(decode(b, pal)), 8)
    save(im, 'retratos', 'todos', f'{face:03d}.png', scale=2)
    faces += 1
for name, face in PEOPLE.items():
    p = os.path.join(out, 'retratos', 'todos', f'{face:03d}.png')
    if os.path.exists(p): Image.open(p).save(os.path.join(out, 'retratos', f'{name}.png'))

# ---- itens (um setor cada a partir de 0x3C19000; o cabeçalho diz qual figura) ------------------
ITEMS = 0x3C19000
items = 0
for item in range(1, 352):
    b = A[ITEMS + item * 2048: ITEMS + (item + 1) * 2048]
    try:
        at = w32(b, 28) + 2
        at = w32(b, 32) + w16(b, at)
        at = w32(b, 20) + w16(b, at) * 4
        at = w32(b, 24) + w16(b, at + 2) + w16(b, at) * 12 - 12
        at = w32(b, 16) + w16(b, at) * 8
        want = (w16(b, at), w16(b, at + 2))
    except struct.error:
        continue
    k = b[0x100:]
    es = entries(k)
    pal = next((e for e in es if e[3] == 1), None)
    pic = next((e for e in es if e[3] != 1 and (e[0], e[1]) == want), None)
    if not pal or not pic or pic[2] > 16 or pic[3] > 48: continue
    im = img(decode(k, pic), pic[2], pic[3], palette(decode(k, pal)), 4)
    save(im, 'itens', f'{item:03d}.png', scale=3)
    items += 1

# ---- mapas das estações (320 x 176) -----------------------------------------------------------
for season, nome in enumerate(['primavera', 'verao', 'outono', 'inverno']):
    at = 0x3D17400 + season * 0xE800
    b = A[at:at + 0xE800]
    vram = {}
    pal = None
    for e in entries(b):
        if e[3] == 1 and e[2] == 256: pal = palette(decode(b, e))
        else: vram[(e[0], e[1])] = e
    # junta as entradas numa "VRAM" de 8 bits a partir da coluna 896, linha 256 (128 x 256 halfwords)
    page = bytearray(256 * 256)
    for (x, y), e in vram.items():
        raw = decode(b, e)
        for j in range(e[3]):
            for i in range(e[2] * 2):
                X, Y = (x - 896) * 2 + i, y - 256 + j
                if 0 <= X < 256 and 0 <= Y < 256: page[Y * 256 + X] = raw[j * e[2] * 2 + i]
    if not pal: continue
    im = Image.new('RGBA', (320, 176))
    px = []
    for y in range(176):
        for x in range(320):
            if x < 256: vx, vy = x, y
            elif y < 80: vx, vy = x - 256, 176 + y
            elif y < 160: vx, vy = 64 + x - 256, 176 + y - 80
            else: vx, vy = 128 + x - 256, 240 + y - 160
            px.append(pal[page[vy * 256 + vx]])
    im.putdata(px)
    save(im, 'mapas', f'{nome}.png', scale=2)

print(f'retratos: {faces}, itens: {items}')
