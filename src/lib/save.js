// Lê e edita o save de Harvest Moon: Back to Nature (SLUS-01115) num memory card de PS1.
// Formato descoberto comparando um save com a memória do jogo no mesmo instante:
// - o save ocupa blocos do cartão (8 KB cada); os 4 primeiros quadros (128 bytes) são o título e o ícone;
// - daí em diante, cada quadro de 128 bytes tem 127 bytes de dados e 1 byte de conferência (XOR dos 127);
// - os dados juntos (o "fluxo") são pedaços da memória do jogo, em ordem fixa (MAP abaixo), e as
//   pessoas em registros curtos de 14 bytes.
// Endereços de memória vêm do HMBTN-ReFarmed (runtime/*.c e 3ds/ui.c).

const CARD = 0x20000, BLOCK = 0x2000, FRAME = 128, DATA = 127, FIRST = 4;
const GAME = 'BASLUS-01115';

// pedaços do fluxo: [início no fluxo, fim, endereço de memória do início]
const MAP = [
  // (0x0000-0x0075: um resumo do jogador para a tela de carregar; o jogo usa o pedaço da data em diante)
  [0x0075, 0x1fb5, 0x800742e2], // galinhas, vacas e ovelhas, cachorro, cavalo
  [0x23cf, 0x59c1, 0x80070cf0], // data, construções, fazenda, jogador, campo
  [0x59ca, 0x6400, 0x8007a5c3], // Harvest Sprites
];
const HEAD_FARM = 0x08, HEAD_PLAYER = 0x1a;
const PEOPLE = 0x1fb5, PERSON = 14, PEOPLE_N = 36;

export const ADDR = {
  date: 0x80070cf0, // ano, estação, dia - 1, dia da semana (halfwords)
  house: 0x80070d06, barn: 0x80070d08, coop: 0x80070d0a, greenhouse: 0x80070d0c,
  farmName: 0x80070d18,
  materials: 0x80070d38, // madeira, ração, -, ração de peixe, ração de galinha
  player: 0x80071a00, bag: 0x80071a1e, money: 0x80071a5c,
  hens: 0x800742ec, herd: 0x800749f4, dog: 0x800759e4, horse: 0x80075ad4,
  sprites: 0x8007a638,
  makers: 0x80070d30, // bits: 0x100000 maionese, 0x100 queijo, 0x200 lã (o que o Saibara entregou)
};

// número de cada pessoa no jogo (registro), pelo id da wiki
// bits da palavra ADDR.makers (o mesmo que o jogo faz ao entregar cada obra)
export const MAKER = { mayo: 0x100000, cheese: 0x100, yarn: 0x200, greenhouse: 0x2000 };
// marcas de evento: RAM 0x8006C870 fica no fluxo a partir daqui
const FLAGS = 0x230b;
export const GAME_ID = { jeff: 1, sasha: 2, karen: 3, saibara: 4, gray: 5, doug: 6, ann: 7, tim: 8, elli: 9, carter: 10, cliff: 11, basil: 12, anna: 13, mary: 14, barley: 15, may: 16, thomas: 17, lillia: 18, rick: 19, popuri: 20, duke: 21, manna: 22, ellen: 23, gotz: 24, kai: 25, zack: 26, harris: 28, kano: 29, louis: 31, greg: 32, stu: 34, won: 35 };
export const MONEY_MOST = 9999999;

const xor = (u8, o) => { let x = 0; for (let i = 0; i < DATA; i++) x ^= u8[o + i]; return x; };

/** abre o arquivo: cartão cru (.mcd/.mcr/.srm), .gme, ou um save avulso (.mcs) */
export function openCard(buf) {
  let u8 = new Uint8Array(buf), wrap = null;
  const head = (n) => String.fromCharCode(...u8.subarray(0, n));
  if (u8.length === CARD + 3904 && head(11) === '123-456-STD') { wrap = { kind: 'gme', pre: u8.slice(0, 3904) }; u8 = u8.slice(3904); }
  else if (u8.length > 128 && (u8.length - 128) % BLOCK === 0 && u8[0] === 0x51) {
    // um save só: a entrada do diretório e os blocos
    const n = (u8.length - 128) / BLOCK, card = new Uint8Array(CARD);
    card[0] = 0x4d; card[1] = 0x43;
    for (let i = 0; i < n; i++) {
      const d = card.subarray((i + 1) * FRAME, (i + 2) * FRAME);
      d.set(u8.subarray(0, FRAME));
      d[0] = i === 0 ? 0x51 : i === n - 1 ? 0x53 : 0x52;
      d[8] = i === n - 1 ? 0xff : i + 1; d[9] = i === n - 1 ? 0xff : 0;
      if (i) d.fill(0, 10, 30);
      card.set(u8.subarray(128 + i * BLOCK, 128 + (i + 1) * BLOCK), (i + 1) * BLOCK);
    }
    wrap = { kind: 'mcs', head: u8.slice(0, 128), n };
    u8 = card;
  } else if (u8.length !== CARD) throw new Error('not-a-card');
  else u8 = u8.slice();
  return { u8, wrap };
}

/** os saves do jogo no cartão: [{ index, file, blocks: [números dos blocos] }] */
export function listSaves(card) {
  const out = [], u8 = card.u8;
  for (let i = 1; i < 16; i++) {
    const d = u8.subarray(i * FRAME, (i + 1) * FRAME);
    if (d[0] !== 0x51) continue;
    const file = String.fromCharCode(...d.subarray(10, 30)).replace(/\0.*$/, '');
    if (!file.startsWith(GAME)) continue;
    const blocks = [i];
    let next = d[8] | (d[9] << 8), guard = 0;
    while (next !== 0xffff && next < 15 && guard++ < 15) { blocks.push(next + 1); const n = u8.subarray((next + 1) * FRAME); next = n[8] | (n[9] << 8); }
    out.push({ index: i, file, blocks });
  }
  return out;
}

// posição de um byte do fluxo no cartão
function at(save, p) {
  const f = FIRST + Math.floor(p / DATA), b = save.blocks[Math.floor(f / 64)];
  return b * BLOCK + (f % 64) * FRAME + (p % DATA);
}
function streamOf(addr) {
  for (const [lo, hi, a] of MAP) if (addr >= a && addr < a + (hi - lo)) return lo + (addr - a);
  return -1;
}

export class Save {
  constructor(card, save) { this.card = card; this.save = save; this.u8 = card.u8; }
  byte(p) { return this.u8[at(this.save, p)]; }
  setByte(p, v) { this.u8[at(this.save, p)] = v & 0xff; }
  u16p(p) { return this.byte(p) | (this.byte(p + 1) << 8); }
  setU16p(p, v) { this.setByte(p, v); this.setByte(p + 1, v >> 8); }
  /** halfword / palavra num endereço de memória (o pedaço do fluxo que o guarda) */
  u16(addr) { const p = streamOf(addr); return p < 0 ? null : this.u16p(p); }
  u32(addr) { const p = streamOf(addr); return p < 0 ? null : (this.u16p(p) | (this.u16p(p + 2) << 16)) >>> 0; }
  setU16(addr, v) { for (const [lo, hi, a] of MAP) if (addr >= a && addr + 1 < a + (hi - lo)) this.setU16p(lo + addr - a, v); }
  setU32(addr, v) { this.setU16(addr, v & 0xffff); this.setU16(addr + 2, v >>> 16); }
  /** nome do jogo: até 8 letras, o resto com FFFF (9 lugares) */
  setText(addr, str) { encodeName(str).forEach((v, i) => this.setU16(addr + i * 2, v)); }
  setTextP(p, str) { encodeName(str).forEach((v, i) => this.setU16p(p + i * 2, v)); }
  // o resumo do começo do save (tela de carregar) também guarda a fazenda e o jogador
  setPlayer(str) { this.setText(ADDR.player, str); this.setTextP(HEAD_PLAYER, str); }
  setFarm(str) { this.setText(ADDR.farmName, str); this.setTextP(HEAD_FARM, str); }
  text(addr, n = 8) { return decodeName([...Array(n)].map((_, i) => this.u16(addr + i * 2))); }
  // pessoas: registro curto; +2 amizade (0-255), +4 amor das garotas (0-65535)
  friendship(id) { return this.u16p(PEOPLE + id * PERSON + 2); }
  love(id) { return this.u16p(PEOPLE + id * PERSON + 4); }
  setFriendship(id, v) { this.setU16p(PEOPLE + id * PERSON + 2, clamp(v, 0, 255)); }
  setLove(id, v) { this.setU16p(PEOPLE + id * PERSON + 4, clamp(v, 0, 65535)); }

  // marcas de evento do jogo (1 bit cada); 58..62 = obra do Gotz pendente, 57 = estufa pronta
  flag(n) { return (this.byte(FLAGS + (n >> 3)) >> (n & 7)) & 1; }
  setFlag(n, on) { const p = FLAGS + (n >> 3), b = this.byte(p); this.setByte(p, on ? b | (1 << (n & 7)) : b & ~(1 << (n & 7))); }
  // sem isso uma obra pendente poderia sobrescrever o nível escolhido na noite seguinte
  clearBuildOrders() { for (let n = 58; n <= 62; n++) this.setFlag(n, 0); }
  setMaker(bit, on) { const f = this.u32(ADDR.makers); this.setU32(ADDR.makers, on ? f | bit : f & ~bit); }
  setHouse(v) { this.setU16(ADDR.house, clamp(v, 0, 2)); }
  // galinheiro: 0 normal, 1 maior, 2 maior + maionese
  setCoop(v) { this.setU16(ADDR.coop, clamp(v, 0, 2)); this.setMaker(MAKER.mayo, v >= 2); }
  // celeiro: 0 normal, 1 maior, 2 + queijo, 3 + queijo e lã
  setBarn(v) { this.setU16(ADDR.barn, clamp(v, 0, 3)); this.setMaker(MAKER.cheese, v >= 2); this.setMaker(MAKER.yarn, v >= 3); }
  setGreenhouse(on) { this.setU16(ADDR.greenhouse, on ? 1 : 0); this.setMaker(MAKER.greenhouse, !!on); this.setFlag(57, !!on); }

  read() {
    const d = [0, 1, 2, 3].map((i) => this.u16(ADDR.date + i * 2));
    const m = [0, 1, 2, 3, 4].map((i) => this.u16(ADDR.materials + i * 2));
    return {
      player: this.text(ADDR.player, 8),
      farm: this.text(ADDR.farmName, 8),
      year: d[0] + 1, season: d[1], day: d[2] + 1, weekday: d[3],
      money: this.u32(ADDR.money),
      lumber: m[0], fodder: m[1], fishFood: m[3], chickenFeed: m[4],
      house: this.u16(ADDR.house), barn: this.u16(ADDR.barn), coop: this.u16(ADDR.coop), greenhouse: this.u16(ADDR.greenhouse),
      bag: this.u16(ADDR.bag),
      makers: ((f) => ({ 319: !!(f & 0x100000), 320: !!(f & 0x100), 321: !!(f & 0x200) }))(this.u32(ADDR.makers)),
      animals: this.animals(),
      sprites: [...Array(7)].map((_, i) => this.u16(ADDR.sprites + i * 0xf8 + 22)),
    };
  }
  /** animais: +0 o tipo, +4 o nome, +22 o carinho (0-255, um coração a cada 25) */
  animals() {
    const out = [];
    const one = (rec, group) => {
      const kind = this.u16(rec);
      if (!kind || kind === 0xffff) return;
      out.push({ rec, group, kind, name: this.text(rec + 4, 8), love: this.u16(rec + 22) });
    };
    one(ADDR.dog, 'dog');
    one(ADDR.horse, 'horse');
    for (let i = 0; i < 20; i++) one(ADDR.herd + i * 184, 'herd');
    for (let i = 0; i < 10; i++) {
      const rec = ADDR.hens + i * 180;
      if (this.u32(rec + 52) & 0x02000000) continue; // ainda no ovo
      one(rec, 'hen');
    }
    return out;
  }
  /** grava as conferências e devolve o arquivo no formato em que veio */
  file() {
    // cada quadro de dados leva o XOR dos seus 127 bytes; o jogo ainda confere um total:
    // o byte 56 do quadro 4 é o XOR das conferências dos quadros 5 em diante (código do jogo em 0x80135B68)
    const at = (g) => this.save.blocks[g >> 6] * BLOCK + (g & 63) * FRAME;
    const frames = this.save.blocks.length * 64;
    let all = 0;
    for (let g = FIRST + 1; g < frames; g++) { const o = at(g); this.u8[o + DATA] = xor(this.u8, o); all ^= this.u8[o + DATA]; }
    const head = at(FIRST);
    this.u8[head + 56] = all;
    this.u8[head + DATA] = xor(this.u8, head);
    const w = this.card.wrap;
    if (!w) return this.u8;
    if (w.kind === 'gme') { const out = new Uint8Array(w.pre.length + CARD); out.set(w.pre); out.set(this.u8, w.pre.length); return out; }
    const out = new Uint8Array(128 + w.n * BLOCK);
    out.set(w.head);
    this.save.blocks.forEach((b, i) => out.set(this.u8.subarray(b * BLOCK, (b + 1) * BLOCK), 128 + i * BLOCK));
    return out;
  }
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));

/** letras do jogo a partir de um texto: só A-Z, a-z e 0-9, até 8; null se não der */
export function encodeName(str) {
  if (!/^[A-Za-z0-9]{1,8}$/.test(str)) return null;
  const out = [...str].map((ch) => {
    const c = ch.charCodeAt(0);
    return c >= 65 && c <= 90 ? c - 65 : c >= 97 && c <= 122 ? 0x20 + c - 97 : 0x40 + c - 48;
  });
  while (out.length < 9) out.push(0xffff);
  return out;
}
export const validName = (s) => /^[A-Za-z0-9]{1,8}$/.test(s);

// letras do jogo: A-Z = 0-25, a-z = 0x20-0x39, algarismos e alguns sinais
export function decodeName(hw) {
  let s = '';
  for (const v of hw) {
    if (v == null || v === 0xffff) break;
    if (v < 26) s += String.fromCharCode(65 + v);
    else if (v >= 0x20 && v < 0x3a) s += String.fromCharCode(97 + v - 0x20);
    else if (v >= 0x40 && v < 0x4a) s += String.fromCharCode(48 + v - 0x40);
    else s += '·';
  }
  return s;
}

// tipos de animal (o número do tipo é o do item do animal no jogo)
export const KIND = { 263: 'dog', 351: 'horse', 350: 'foal', 352: 'calf', 353: 'heifer', 354: 'cow', 355: 'cow', 356: 'lamb', 357: 'sheep', 358: 'sheep', 265: 'hen', 266: 'chick' };
// cores do coração das garotas: onde cada uma começa
export const LOVE_AT = [0, 5000, 20000, 30000, 40000, 50000, 60000];
export const loveColour = (v) => { let i = 0; while (i < 6 && v >= LOVE_AT[i + 1]) i++; return i; };
