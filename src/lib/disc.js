// Lê as imagens do jogo direto do disco da própria pessoa (Harvest Moon: Back to Nature, USA, SLUS-01115).
// Nada sai do aparelho: o arquivo é lido em pedaços com File.slice e as imagens ficam no IndexedDB.
// Os formatos e endereços vêm do port do 3DS (3ds/ui_art.c).

const ITEM_PICTURES = 0x3c19000;
const MAP_PACK = 0x3d17400;
const MAP_SIZE = 0xe800;

const u16 = (b, p) => b[p] | (b[p + 1] << 8);
const u32 = (b, p) => (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24)) >>> 0;

/** Um disco: .bin (setores de 2352 bytes) ou .iso (2048). */
class Disc {
  constructor(file) {
    this.file = file;
    this.raw = file.size % 2352 === 0; // .bin cru do PS1; senão, .iso de 2048
  }
  async sectors(lba, count) {
    const size = this.raw ? 2352 : 2048;
    const skip = this.raw ? 24 : 0;
    const buf = new Uint8Array(await this.file.slice(lba * size, (lba + count) * size).arrayBuffer());
    if (!this.raw) return buf;
    const out = new Uint8Array(count * 2048);
    for (let i = 0; i < count; i++) out.set(buf.subarray(i * 2352 + skip, i * 2352 + skip + 2048), i * 2048);
    return out;
  }
  /** n bytes a partir do byte `at` do A_FILE.BIN */
  async read(at, n) {
    const first = Math.floor(at / 2048);
    const last = Math.floor((at + n - 1) / 2048);
    const data = await this.sectors(this.aFile + first, last - first + 1);
    return data.subarray(at - first * 2048, at - first * 2048 + n);
  }
  async open() {
    const pvd = await this.sectors(16, 1);
    if (String.fromCharCode(...pvd.subarray(1, 6)) !== 'CD001') throw new Error('not-a-disc');
    const rootLba = u32(pvd, 158);
    const root = await this.sectors(rootLba, 1);
    const files = {};
    for (let at = 0; at < 2048 && root[at]; at += root[at]) {
      const len = root[at + 32];
      const name = String.fromCharCode(...root.subarray(at + 33, at + 33 + len)).replace(/;1$/, '');
      files[name] = u32(root, at + 2);
    }
    if (!('SLUS_011.15' in files) || !files['A_FILE.BIN'] || !files['A_FILE.HDT']) throw new Error('wrong-game');
    this.aFile = files['A_FILE.BIN'];
    const hdt = await this.sectors(files['A_FILE.HDT'], 1);
    this.starts = Array.from({ length: 6 }, (_, i) => u32(hdt, i * 4));
  }
}

/** entradas de um pacote 0D 10: x, y, w (em halfwords), h, flags, início, tamanho */
function entries(b) {
  if (b[0] !== 0x0d || b[1] !== 0x10) return [];
  const n = u16(b, 2), res = [];
  let p = 4;
  for (let i = 0; i < n && p + 12 <= b.length; i++) {
    const s = u32(b, p);
    const e = { fl: s >>> 24, size: s & 0xffffff, x: u16(b, p + 4), y: u16(b, p + 6), w: u16(b, p + 8), h: u16(b, p + 10), q: p + 12 };
    res.push(e);
    p = e.q + ((e.size + 3) & ~3);
  }
  return res;
}

function decode(b, e) {
  const total = e.w * 2 * e.h;
  let raw = new Uint8Array(total);
  let q = e.q, k = 0;
  const end = e.q + e.size;
  if (e.fl & 4) raw.set(b.subarray(q, Math.min(q + total, b.length)));
  else {
    while (k < total && q < end) {
      const c = b[q];
      if (c < 128) { raw.fill(b[q + 1], k, Math.min(k + c, total)); k += c; q += 2; }
      else { const n = 257 - c - 1; raw.set(b.subarray(q + 1, Math.min(q + 1 + n, q + 1 + total - k)), k); k += n; q += n + 1; }
    }
  }
  if (e.fl & 8) {
    const o = new Uint8Array(total);
    for (let i = 0; i < total; i++) o[(i % e.h) * e.w * 2 + Math.floor(i / e.h)] = raw[i];
    raw = o;
  }
  return raw;
}

function palette(raw) {
  const pal = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const c = raw[i] | (raw[i + 1] << 8);
    pal.push(c ? [((c & 31) * 255) / 31, (((c >> 5) & 31) * 255) / 31, (((c >> 10) & 31) * 255) / 31, 255] : [0, 0, 0, 0]);
  }
  return pal;
}

async function toPng(w, h, pixel) {
  const data = new ImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) data.data.set(pixel(x, y), (y * w + x) * 4);
  if (typeof OffscreenCanvas !== 'undefined') {
    const c = new OffscreenCanvas(w, h);
    c.getContext('2d').putImageData(data, 0, 0);
    return c.convertToBlob({ type: 'image/png' });
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').putImageData(data, 0, 0);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}

function picture(raw, e, pal, bits) {
  const wide = bits === 8 ? e.w * 2 : e.w * 4;
  const dot = (x, y) => {
    if (bits === 8) return raw[y * wide + x];
    const v = raw[y * e.w * 2 + (x >> 1)];
    return (v >> ((x & 1) * 4)) & 15;
  };
  return { w: wide, h: e.h, pixel: (x, y) => pal[dot(x, y)] || [0, 0, 0, 0] };
}

/** retrato (8 bits) da parte 1 do A_FILE */
async function face(disc, n) {
  const b = await disc.read(disc.starts[1] + n * 6144, 6144);
  const es = entries(b);
  const pal = es.find((e) => e.h === 1), pic = es.find((e) => e.h !== 1);
  if (!pal || !pic) return null;
  const p = picture(decode(b, pic), pic, palette(decode(b, pal)), 8);
  return toPng(p.w, p.h, p.pixel);
}

/** ícone de um item: um setor cada; as tabelas do cabeçalho dizem qual figura do pacote */
async function item(all, id) {
  const b = all.subarray(id * 2048, (id + 1) * 2048);
  try {
    let at = u32(b, 28) + 2;
    at = u32(b, 32) + u16(b, at);
    at = u32(b, 20) + u16(b, at) * 4;
    at = u32(b, 24) + u16(b, at + 2) + u16(b, at) * 12 - 12;
    at = u32(b, 16) + u16(b, at) * 8;
    if (at < 0 || at + 4 > 2048) return null;
    const wx = u16(b, at), wy = u16(b, at + 2);
    const k = b.subarray(0x100);
    const es = entries(k);
    const pal = es.find((e) => e.h === 1);
    const pic = es.find((e) => e.h !== 1 && e.x === wx && e.y === wy);
    if (!pal || !pic || pic.w > 8 || pic.h > 32) return null;
    const p = picture(decode(k, pic), pic, palette(decode(k, pal)), 4);
    return toPng(p.w, p.h, p.pixel);
  } catch { return null; }
}

/** mapa da cidade numa estação, 320 x 176 */
async function map(disc, season) {
  const b = await disc.read(MAP_PACK + season * MAP_SIZE, MAP_SIZE);
  const page = new Uint8Array(256 * 256);
  let pal = null;
  for (const e of entries(b)) {
    if (e.h === 1 && e.w === 256) { pal = palette(decode(b, e)); continue; }
    const raw = decode(b, e);
    for (let j = 0; j < e.h; j++)
      for (let i = 0; i < e.w * 2; i++) {
        const X = (e.x - 896) * 2 + i, Y = e.y - 256 + j;
        if (X >= 0 && X < 256 && Y >= 0 && Y < 256) page[Y * 256 + X] = raw[j * e.w * 2 + i];
      }
  }
  if (!pal) return null;
  return toPng(320, 176, (x, y) => {
    let vx, vy;
    if (x < 256) { vx = x; vy = y; }
    else if (y < 80) { vx = x - 256; vy = 176 + y; }
    else if (y < 160) { vx = 64 + x - 256; vy = 176 + y - 80; }
    else { vx = 128 + x - 256; vy = 240 + y - 160; }
    return pal[page[vy * 256 + vx]];
  });
}

/**
 * Extrai tudo. faces: { chave: número do retrato }, items: lista de números de itens do jogo.
 * Devolve { chave: Blob } com chaves "face:karen", "item:65", "map:0".
 */
export async function extract(file, faces, items, progress = () => {}) {
  const disc = new Disc(file);
  await disc.open();
  const out = {};
  const total = Object.keys(faces).length + items.length + 4;
  let done = 0;
  const tick = () => progress(++done / total);
  for (const [key, n] of Object.entries(faces)) { const b = await face(disc, n); if (b) out[`face:${key}`] = b; tick(); }
  const all = await disc.read(ITEM_PICTURES, 352 * 2048);
  for (const id of items) { const b = await item(all, id); if (b) out[`item:${id}`] = b; tick(); }
  for (let s = 0; s < 4; s++) { const b = await map(disc, s); if (b) out[`map:${s}`] = b; tick(); }
  return out;
}
