// Toca as músicas do jogo a partir dos dados do disco da própria pessoa (a wiki não traz nenhuma música).
// Cada música é um par VAB (instrumentos) + SEQ (partitura). O sequenciador segue as contas da biblioteca
// de som do jogo (libsnd, 60 passos por segundo, 22 vozes) e o chip segue runtime/spu.c do ReFarmed (MIT).
// Conferido registro por registro com o código do jogo nas 36 músicas (scripts não incluídos).

export const RATE = 44100;
const STEP = 735; // amostras por passo de 1/60 s
const VOICES = 22;

// Interpolação de 4 pontos do chip de som do PS1 (tabela do próprio chip, via runtime/spu.c do ReFarmed, licença MIT)
const GAUSS = new Int16Array([
  -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
  0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3,
  3, 4, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 11, 12, 13, 14,
  15, 16, 17, 18, 19, 21, 22, 24, 25, 27, 28, 30, 32, 33, 35, 37,
  39, 41, 44, 46, 48, 51, 53, 56, 58, 61, 64, 67, 70, 73, 77, 80,
  84, 87, 91, 95, 99, 103, 107, 111, 116, 120, 125, 130, 135, 140, 145, 150,
  156, 161, 167, 173, 179, 186, 192, 199, 205, 212, 219, 227, 234, 242, 250, 257,
  266, 274, 283, 291, 300, 309, 319, 328, 338, 348, 358, 369, 379, 390, 401, 412,
  424, 436, 448, 460, 473, 485, 498, 512, 525, 539, 553, 567, 582, 597, 612, 627,
  643, 659, 675, 692, 708, 726, 743, 761, 779, 797, 816, 835, 854, 874, 894, 914,
  935, 956, 977, 999, 1020, 1043, 1066, 1089, 1112, 1136, 1160, 1184, 1209, 1234, 1260, 1286,
  1312, 1339, 1366, 1394, 1422, 1450, 1479, 1508, 1537, 1567, 1598, 1628, 1660, 1691, 1723, 1756,
  1789, 1822, 1856, 1890, 1924, 1959, 1995, 2031, 2067, 2104, 2141, 2179, 2217, 2256, 2295, 2334,
  2374, 2415, 2456, 2497, 2539, 2582, 2624, 2668, 2712, 2756, 2801, 2846, 2892, 2938, 2985, 3032,
  3079, 3128, 3176, 3225, 3275, 3325, 3376, 3427, 3479, 3531, 3584, 3637, 3691, 3745, 3799, 3855,
  3910, 3967, 4023, 4081, 4138, 4197, 4255, 4315, 4374, 4435, 4495, 4557, 4619, 4681, 4744, 4807,
  4871, 4935, 5000, 5065, 5131, 5197, 5264, 5332, 5399, 5468, 5536, 5606, 5676, 5746, 5817, 5888,
  5959, 6032, 6104, 6177, 6251, 6325, 6400, 6475, 6550, 6626, 6702, 6779, 6856, 6934, 7012, 7091,
  7170, 7249, 7329, 7409, 7490, 7571, 7653, 7735, 7817, 7900, 7983, 8066, 8150, 8234, 8319, 8404,
  8489, 8575, 8661, 8748, 8834, 8922, 9009, 9097, 9185, 9273, 9362, 9451, 9541, 9630, 9720, 9811,
  9901, 9992, 10083, 10174, 10266, 10358, 10450, 10542, 10635, 10727, 10820, 10913, 11007, 11100, 11194, 11288,
  11382, 11476, 11571, 11665, 11760, 11855, 11950, 12045, 12140, 12236, 12331, 12427, 12522, 12618, 12714, 12809,
  12905, 13001, 13097, 13193, 13289, 13385, 13481, 13577, 13673, 13769, 13865, 13961, 14056, 14152, 14248, 14343,
  14439, 14534, 14630, 14725, 14820, 14915, 15010, 15104, 15199, 15293, 15387, 15481, 15575, 15669, 15762, 15855,
  15948, 16041, 16133, 16226, 16317, 16409, 16500, 16592, 16682, 16773, 16863, 16953, 17042, 17131, 17220, 17308,
  17396, 17484, 17571, 17658, 17744, 17830, 17916, 18001, 18086, 18170, 18254, 18337, 18420, 18502, 18584, 18665,
  18746, 18826, 18905, 18985, 19063, 19141, 19219, 19295, 19372, 19447, 19522, 19597, 19671, 19744, 19816, 19888,
  19959, 20030, 20100, 20169, 20238, 20306, 20373, 20439, 20505, 20570, 20634, 20698, 20760, 20822, 20884, 20944,
  21004, 21063, 21121, 21178, 21235, 21290, 21345, 21399, 21452, 21505, 21556, 21607, 21657, 21706, 21754, 21801,
  21848, 21893, 21938, 21982, 22025, 22066, 22107, 22148, 22187, 22225, 22262, 22299, 22334, 22369, 22402, 22435,
  22467, 22498, 22527, 22556, 22584, 22611, 22637, 22662, 22686, 22709, 22731, 22752, 22772, 22791, 22809, 22826,
  22842, 22857, 22872, 22885, 22897, 22908, 22918, 22927, 22935, 22942, 22948, 22953, 22957, 22960, 22962, 22963,
]);
const FIR = [-1, 0, 2, 0, -10, 0, 35, 0, -103, 0, 266, 0, -616, 0, 1332, 0, -2960, 0, 10246, 16384, 10246, 0, -2960, 0, 1332, 0, -616, 0, 266, 0, -103, 0, 35, 0, -10, 0, 2, 0, -1];

// Ajustes de eco: [tamanho da área em bytes, 32 registradores]. O jogo usa sala (1), estúdio (4) e salão (5).
const REVERB = {
  1: [9920, [125, 91, 28032, 21688, 48848, 0, 0, 47744, 22528, 21248, 1238, 819, 1008, 551, 884, 495, 820, 437, 0, 0, 0, 0, 0, 0, 0, 0, 436, 310, 184, 92, 32768, 32768]],
  4: [28640, [227, 169, 28512, 20392, 48352, 17680, 48880, 42624, 22144, 21184, 3579, 2904, 3337, 2620, 3033, 2419, 2905, 2266, 2265, 1513, 2028, 1200, 1775, 978, 1514, 797, 796, 568, 340, 170, 32768, 32768]],
  5: [44512, [421, 313, 24576, 20480, 19456, 47104, 48128, 49152, 24576, 23552, 5562, 4539, 5314, 4285, 4540, 3521, 4544, 3523, 3520, 2497, 3012, 1985, 2560, 1741, 2498, 1473, 1472, 1050, 628, 314, 32768, 32768]],
};
// eco de cada música: tipo e força (a posição 0 não é usada)
const SONG_REVERB = [[5,40], [1,64], [1,64], [5,64], [1,64], [1,64], [1,64], [1,64], [1,64], [5,40], [4,48], [4,48], [4,48], [1,64], [1,64], [4,64], [4,64], [1,64], [1,64], [1,64], [1,64], [5,64], [5,96], [5,80], [5,80], [5,64], [1,64], [5,64], [5,80], [5,80], [1,64], [4,64], [4,64], [5,64], [5,64], [5,64], [0,0]];

const PITCH = Array.from({ length: 12 }, (_, i) => Math.floor(32768 * 2 ** (i / 12)));
const FINE = Array.from({ length: 128 }, (_, i) => Math.floor(32768 * 2 ** (i / 1536)));
const ADPCM_A = [0, 60, 115, 98, 122], ADPCM_B = [0, 0, -52, -55, -60];

const u16 = (b, p) => b[p] | (b[p + 1] << 8);
const div = (a, b) => Math.trunc(a / b);
const clamp = (v) => (v < -32768 ? -32768 : v > 32767 ? 32767 : v);
const sx16 = (v) => (v << 16) >> 16;

/** acha as músicas num trecho do A_FILE: [{ vab, seq, end }], posições em bytes (sempre no começo de um setor) */
export function findSongs(data) {
  const is = (at, s) => [...s].every((c, i) => data[at + i] === c.charCodeAt(0));
  const songs = [];
  let vab = -1;
  for (let at = 0; at + 4 <= data.length; at += 2048) {
    if (is(at, 'pBAV')) {
      if (songs.length) songs[songs.length - 1].end ??= at;
      vab = at;
    } else if (is(at, 'pQES') && vab >= 0) { songs.push({ vab, seq: at }); vab = -1; }
  }
  if (songs.length) songs[songs.length - 1].end ??= data.length;
  return songs;
}

function readBank(b) {
  const ps = u16(b, 18);
  const progs = [];
  let block = 0;
  for (let i = 0; i < 128; i++) {
    const p = 32 + i * 16;
    const n = b[p];
    const prog = { vol: b[p + 1], pan: b[p + 4], tones: [] };
    if (n) {
      for (let k = 0; k < n; k++) {
        const t = 32 + 2048 + block * 512 + k * 32;
        prog.tones.push({
          prior: b[t], echo: !!(b[t + 1] & 4), vol: b[t + 2], pan: b[t + 3], center: b[t + 4], shift: b[t + 5],
          min: b[t + 6], max: b[t + 7], down: b[t + 12], up: b[t + 13], a1: u16(b, t + 16), a2: u16(b, t + 18), vag: u16(b, t + 22),
        });
      }
      block++;
    }
    progs.push(prog);
  }
  const table = 32 + 2048 + ps * 512;
  const starts = [0];
  let at = 0;
  for (let i = 0; i < 255; i++) { at += u16(b, table + i * 2) * 8; starts.push(at); }
  // no disco, os sons começam no setor seguinte ao cabeçalho
  return { ps, mvol: b[24], progs, starts, body: b.subarray((table + 512 + 2047) & ~2047) };
}

/** o chip: 22 vozes, envelope, interpolação e eco */
class Chip {
  constructor(body, reverb) {
    this.body = body;
    this.v = Array.from({ length: VOICES }, () => ({
      counter: 0, env: 0, l: 0, r: 0, h0: 0, h1: 0, cur: 0, repeat: 0, envCounter: 0, phase: 3, flags: 0, need: true,
      buf: new Int32Array(32), pitch: 0, start: 0, a1: 0, a2: 0, echo: false,
    }));
    const [size, regs] = REVERB[reverb[0]] || [16, new Array(32).fill(0)];
    this.depth = Math.floor((reverb[1] * 32767) / 127);
    this.regs = regs;
    this.size = size >> 1;
    this.mem = new Int16Array(this.size);
    this.at = 0;
    this.half = 0;
    this.inPos = 0; this.outPos = 0;
    this.rin = [new Int32Array(64), new Int32Array(64)];
    this.rout = [new Int32Array(32), new Int32Array(32)];
  }
  on(i) {
    const v = this.v[i];
    v.cur = v.start; v.counter = 0; v.env = 0; v.envCounter = 0; v.phase = 0; v.h0 = v.h1 = 0;
    v.buf[0] = v.buf[1] = v.buf[2] = 0; v.need = true;
  }
  off(i) { const v = this.v[i]; if (v.phase !== 3) { v.phase = 3; v.envCounter = 0; } }
  decode(v) {
    const b = this.body, p = v.cur, head = b[p] | 0;
    let shift = head & 15; if (shift > 12) shift = 9;
    const f = Math.min((head >> 4) & 7, 4), fa = ADPCM_A[f], fb = ADPCM_B[f];
    let h0 = v.h0, h1 = v.h1, k = 3;
    for (let i = 2; i < 16; i++) {
      const byte = b[p + i] | 0;
      for (let n = 0; n < 2; n++) {
        const nib = n ? byte >> 4 : byte & 15;
        const s = clamp((((nib << 28) >> 16) >> shift) + ((h0 * fa) >> 6) + ((h1 * fb) >> 6));
        h1 = h0; h0 = s;
        v.buf[k++] = s;
      }
    }
    v.h0 = h0; v.h1 = h1;
    v.flags = b[p + 1] | 0;
    if (v.flags & 4) v.repeat = p;
    v.need = false;
  }
  envelope(v) {
    const { a1, a2 } = v;
    if (v.phase === 0 && v.env >= 32767) { v.phase = 1; v.envCounter = 0; }
    if (v.phase === 1 && v.env <= ((a1 & 15) + 1) * 2048) { v.phase = 2; v.envCounter = 0; }
    let rate, dec, expo, all = 127;
    if (v.phase === 0) { rate = (a1 >> 8) & 127; dec = false; expo = a1 >> 15; }
    else if (v.phase === 1) { rate = ((a1 >> 4) & 15) << 2; dec = true; expo = 1; all = 124; }
    else if (v.phase === 2) { rate = (a2 >> 6) & 127; dec = !!((a2 >> 14) & 1); expo = a2 >> 15; }
    else { if (!v.env) return; rate = (a2 & 31) << 2; dec = true; expo = (a2 >> 5) & 1; all = 124; }
    const shift = rate >> 2;
    let step = 7 - (rate & 3);
    if (dec) step = ~step;
    if (shift < 11) step *= 1 << (11 - shift);
    let inc = shift > 11 ? 32768 >> (shift - 11) : 32768;
    if (expo) {
      if (dec) step = (step * v.env) >> 15;
      else if (v.env > 0x6000) {
        if (shift < 10) step >>= 2; else if (shift >= 11) inc >>= 2; else { step >>= 1; inc >>= 1; }
      }
    }
    if ((rate & all) !== all && inc === 0) inc = 1;
    inc += v.envCounter;
    if (!(inc & 32768)) { v.envCounter = inc; return; }
    v.envCounter = 0;
    const e = v.env + step;
    v.env = e > 32767 ? 32767 : dec ? (e < 0 ? 0 : e) : e < -32768 ? -32768 : e;
  }
  echo(ch, input) {
    const { regs: R, mem, size, at } = this;
    const V = (i) => sx16(R[i]);
    const idx = (off) => { let a = (at + off) % size; if (a < 0) a += size; return a; };
    const wall = V(7), iir = V(2), apf1 = V(8), apf2 = V(9);
    const same = R[10 + ch] * 4, diff = R[18 + ch] * 4, m1 = R[26 + ch] * 4, m2 = R[28 + ch] * 4;
    const inp = (input * V(30 + ch)) >> 15;
    const dSame = mem[idx(R[16 + ch] * 4)], pSame = mem[idx(same - 1)], dDiff = mem[idx(R[24 + (ch ^ 1)] * 4)];
    mem[idx(same)] = clamp((((clamp(inp + ((dSame * wall) >> 15)) - pSame) * iir) >> 15) + pSame);
    const pDiff = mem[idx(diff - 1)], c1 = mem[idx(R[12 + ch] * 4)];
    mem[idx(diff)] = clamp((((clamp(inp + ((dDiff * wall) >> 15)) - pDiff) * iir) >> 15) + pDiff);
    const c2 = mem[idx(R[14 + ch] * 4)], c3 = mem[idx(R[20 + ch] * 4)], c4 = mem[idx(R[22 + ch] * 4)];
    const d1 = mem[idx(m1 - R[0] * 4)], d2 = mem[idx(m2 - R[1] * 4)];
    const sum = ((c1 * V(3)) >> 15) + ((c2 * V(4)) >> 15) + ((c3 * V(5)) >> 15) + ((c4 * V(6)) >> 15);
    const x1 = clamp(sum - ((d1 * apf1) >> 15));
    const y1 = clamp(((x1 * apf1) >> 15) + d1);
    const x2 = clamp(y1 - ((d2 * apf2) >> 15));
    mem[idx(m1)] = x1;
    mem[idx(m2)] = x2;
    return clamp(((x2 * apf2) >> 15) + d2);
  }
  /** escreve n amostras estéreo em out a partir da posição at */
  run(n, out, to) {
    const { rin, rout, depth } = this;
    const res = [0, 0];
    for (let s = 0; s < n; s++) {
      let L = 0, R = 0, el = 0, er = 0;
      for (const v of this.v) {
        if (v.env === 0 && v.phase === 3) continue; // voz parada
        if (v.need) this.decode(v);
        if (v.env !== 0) {
          const i = (v.counter >> 4) & 255, k = v.counter >> 12, b = v.buf;
          const smp = ((GAUSS[255 - i] * b[k]) >> 15) + ((GAUSS[511 - i] * b[k + 1]) >> 15) + ((GAUSS[256 + i] * b[k + 2]) >> 15) + ((GAUSS[i] * b[k + 3]) >> 15);
          const o = Math.min((smp * v.env) >> 15, 32767);
          const l = (o * v.l) >> 15, r = (o * v.r) >> 15;
          L += l; R += r;
          if (v.echo) { el += l; er += r; }
        }
        this.envelope(v);
        v.counter += v.pitch > 0x3fff ? 0x4000 : v.pitch;
        if (v.counter >= 114688) { // fim do bloco de 28 amostras
          v.counter -= 114688;
          v.buf[0] = v.buf[28]; v.buf[1] = v.buf[29]; v.buf[2] = v.buf[30];
          if (v.flags & 1) {
            v.cur = v.repeat;
            if (!(v.flags & 2)) { v.phase = 3; v.env = 0; v.envCounter = 0; }
          } else v.cur += 16;
          v.need = true;
        }
      }
      const p = this.inPos;
      rin[0][p] = clamp(el); rin[1][p] = clamp(er);
      this.inPos = (p + 1) & 63;
      if (this.half) {
        const q = this.outPos;
        for (let ch = 0; ch < 2; ch++) {
          let acc = FIR[19] * rin[ch][(p - 19) & 63];
          for (let k = 0; k < 39; k += 2) acc += FIR[k] * rin[ch][(p - 38 + k) & 63];
          rout[ch][q] = this.echo(ch, clamp(acc >> 15));
        }
        this.outPos = (q + 1) & 31;
        this.at = (this.at + 1) % this.size;
        for (let ch = 0; ch < 2; ch++) {
          let acc = 0;
          for (let j = 0; j < 20; j++) acc += FIR[2 * j] * rout[ch][(q - j) & 31];
          res[ch] = clamp(acc >> 14);
        }
      } else {
        const q = (this.outPos - 10) & 31;
        res[0] = rout[0][q]; res[1] = rout[1][q];
      }
      this.half ^= 1;
      out[to++] = (clamp(L + ((res[0] * depth) >> 15)) * 32766) >> 15;
      out[to++] = (clamp(R + ((res[1] * depth) >> 15)) * 32766) >> 15;
    }
  }
}

/** o sequenciador da libsnd: lê a partitura e comanda as vozes */
class Player {
  constructor(vab, seq, reverb) {
    this.bank = readBank(vab);
    this.seq = seq;
    this.chip = new Chip(this.bank.body, reverb);
    this.res = (seq[8] << 8) | seq[9];
    const usec = (seq[10] << 16) | (seq[11] << 8) | seq[12];
    this.tempo(usec, 60000000 % usec > usec >> 1 ? 1 : 0); // só a abertura arredonda; as mudanças no meio truncam
    this.at = 15;
    this.status = 0;
    this.loop = null; this.loops = 0;
    this.prog = new Array(16).fill(0).map((_, i) => i);
    this.vol = new Array(16).fill(127);
    this.pan = new Array(16).fill(64);
    this.slots = Array.from({ length: VOICES }, () => ({ prior: 0, age: 0, env: 0, busy: false, note: -1, prog: -1, tone: null, vel: 0, dirty: 0, l: 0, r: 0, pitch: 0, a1: 0, a2: 0, start: 0, echo: false }));
    this.kon = new Set(); this.koff = new Set();
    this.wait = this.delta();
  }
  tempo(usec, up = 0) {
    const n = this.res * (Math.floor(60000000 / usec) + up) * 10;
    this.step = Math.floor(n / 3600) + (n % 3600 > 1800 ? 1 : 0);
  }
  delta() {
    let v = 0, b;
    do { b = this.seq[this.at++]; v = v * 128 + (b & 127); } while (b & 128);
    return v * 10;
  }
  /** manda ao chip o que mudou no passo anterior */
  flush() {
    const { chip, slots } = this;
    slots.forEach((s, i) => { s.env = chip.v[i].env; });
    slots.forEach((s, i) => {
      if (!s.dirty) return;
      const v = chip.v[i];
      if (s.dirty & 1) { v.l = s.l * 2; v.r = s.r * 2; }
      if (s.dirty & 4) v.pitch = s.pitch;
      if (s.dirty & 8) { v.start = s.start; v.a1 = s.a1; v.a2 = s.a2; }
      s.dirty = 0;
    });
    for (const i of this.koff) chip.off(i);
    for (const i of this.kon) chip.on(i);
    slots.forEach((s, i) => { chip.v[i].echo = s.echo; });
    this.kon.clear(); this.koff.clear();
  }
  tick() {
    this.flush();
    const rest = this.wait - this.step;
    if (rest > 0) { this.wait = rest; return; }
    let t = this.wait;
    do {
      do this.event(); while (this.wait === 0 && !this.ended);
      t += this.wait;
    } while (t < this.step && !this.ended);
    this.wait = t - this.step;
  }
  event() {
    const q = this.seq;
    if (q[this.at] & 128) this.status = q[this.at++];
    const ch = this.status & 15, kind = this.status >> 4;
    if (kind === 9) {
      const note = q[this.at++], vel = q[this.at++];
      this.wait = this.delta();
      if (vel) this.noteOn(ch, note, vel); else this.noteOff(ch, note);
    } else if (kind === 11) {
      const cc = q[this.at++], val = q[this.at++];
      if (cc === 99 && val === 30) { // fim da volta: retoma no começo dela
        this.delta();
        this.loops++;
        this.at = this.loop ?? 15;
        this.wait = 0;
        return;
      }
      if (cc === 7) { this.vol[ch] = val; this.mix(ch); }
      if (cc === 10) { this.pan[ch] = val; this.mix(ch); }
      this.wait = this.delta();
      if (cc === 99 && val === 20) this.loop = this.at;
    } else if (kind === 12) {
      this.prog[ch] = q[this.at++];
      this.wait = this.delta();
    } else if (kind === 14) {
      this.at++;
      this.bend(ch, q[this.at++] - 64);
      this.wait = this.delta();
    } else if (this.status === 255 && q[this.at] === 0x51) {
      this.tempo((q[this.at + 1] << 16) | (q[this.at + 2] << 8) | q[this.at + 3]);
      this.at += 4;
      this.wait = this.delta();
    } else { this.ended = true; this.wait = 0; }
  }
  gain(vel, chVol, pan, prog, tone) {
    let t = div(div(vel * chVol, 127) * this.bank.mvol * 16383, 16129);
    t = div(t * prog.vol * tone.vol, 16129);
    let l = t, r = t;
    for (const p of [tone.pan, prog.pan, pan]) {
      if (p < 64) r = div(r * p, 63); else l = div(l * (127 - p), 63);
    }
    return [div(l * l, 16383), div(r * r, 16383)];
  }
  pitch(note, fine, tone) {
    let f = Math.min(tone.shift, 127) + fine;
    const oct = div(f, 128);
    let n = note + oct - tone.center;
    f -= oct * 128;
    if (f < 0) { f += 128; n--; }
    const o = Math.floor(n / 12) - 2;
    const p = (PITCH[((n % 12) + 12) % 12] * FINE[f]) >>> 16;
    return o >= 0 ? 0x3fff : (p + (1 << (-o - 1))) >>> -o;
  }
  /** escolhe a voz: a primeira livre; senão a de menor prioridade, mais baixa, mais antiga */
  voice(prior) {
    const S = this.slots;
    let pick = S.findIndex((s) => !s.busy && s.env === 0);
    if (pick < 0) {
      let low = prior, env = 0xffff, age = 0;
      S.forEach((s, i) => {
        if (s.prior < low) { low = s.prior; pick = i; env = s.env; age = s.age; }
        else if (s.prior === low) {
          if (s.env < env) { pick = i; env = s.env; age = s.age; }
          else if (s.env === env && s.age > age) { pick = i; age = s.age; }
        }
      });
      if (pick < 0) return -1;
    }
    for (const s of S) s.age++;
    S[pick].age = 0;
    S[pick].prior = prior;
    return pick;
  }
  noteOn(ch, note, vel) {
    const id = this.prog[ch], prog = this.bank.progs[id];
    if (id >= this.bank.ps) return;
    for (const tone of prog.tones) {
      if (note < tone.min || note > tone.max) continue;
      const i = this.voice(tone.prior);
      if (i < 0) continue;
      const [l, r] = this.gain(vel, this.vol[ch], this.pan[ch], prog, tone);
      Object.assign(this.slots[i], {
        busy: true, env: 0x7fff, note, prog: id, tone, vel, l, r, pitch: this.pitch(note, 0, tone),
        start: this.bank.starts[tone.vag], a1: tone.a1, a2: tone.a2, echo: tone.echo, dirty: 15,
      });
      this.koff.delete(i);
      this.kon.add(i);
    }
  }
  noteOff(ch, note) {
    this.slots.forEach((s, i) => {
      if (s.note !== note || s.prog !== this.prog[ch]) return;
      s.busy = false;
      this.kon.delete(i);
      this.koff.add(i);
    });
  }
  // o jogo procura as notas pelo instrumento, não pelo canal; volume e lado 0 contam como 1
  mix(ch) {
    for (const s of this.slots) {
      if (s.prog !== this.prog[ch]) continue;
      [s.l, s.r] = this.gain(s.vel, this.vol[ch] || 1, this.pan[ch] || 1, this.bank.progs[s.prog], s.tone);
      s.dirty |= 1;
    }
  }
  bend(ch, b) {
    for (const s of this.slots) {
      if (s.prog !== this.prog[ch]) continue;
      let note = s.note, fine = 0;
      if (b > 0) { const p = b * s.tone.up, k = div(p, 63); note += k; fine = (p - k * 63) * 2; }
      if (b < 0) { const p = b * s.tone.down, k = div(p, 64); note += k - 1; fine = (p - k * 64) * 2 + 127; }
      s.pitch = this.pitch(note, fine, s.tone);
      s.dirty |= 4;
    }
  }
}

/** song: { n, vab, seq } com os bytes; devolve o som pronto e onde a volta começa e termina (em segundos) */
export function render({ n, vab, seq }, { fade = 6, progress = () => {}, raw = 0, onTick } = {}) {
  const p = new Player(vab, seq, SONG_REVERB[n] || [0, 0]);
  const chunks = [];
  let ticks = 0, first = 0, end = raw || Infinity;
  while (ticks < end && ticks < 60 * 60 * 12) {
    p.tick();
    onTick?.(ticks, p);
    ticks++;
    if (!raw && p.loops && end === Infinity) {
      if (p.loops === 1 && !first) { first = ticks; }
      // músicas curtas tocam duas voltas; as longas, uma
      if (p.loops === 2 || first > 60 * 90) end = ticks + fade * 60;
    }
    const out = new Int16Array(STEP * 2);
    p.chip.run(STEP, out, 0);
    chunks.push(out);
    if (ticks % 120 === 0) progress(ticks / 60);
  }
  const pcm = new Int16Array(chunks.length * STEP * 2);
  chunks.forEach((c, i) => pcm.set(c, i * STEP * 2));
  if (!raw) {
    // o jogo mistura baixo: sobe 5 dB e termina sumindo
    const len = pcm.length / 2, tail = fade * RATE;
    for (let i = 0; i < len; i++) {
      const g = 1.78 * Math.min(1, (len - i) / tail);
      pcm[i * 2] = clamp(Math.round(pcm[i * 2] * g));
      pcm[i * 2 + 1] = clamp(Math.round(pcm[i * 2 + 1] * g));
    }
  }
  return pcm;
}

/** cabeçalho WAV + som */
export function toWav(pcm) {
  const h = new DataView(new ArrayBuffer(44));
  const s = (at, t) => [...t].forEach((c, i) => h.setUint8(at + i, c.charCodeAt(0)));
  s(0, 'RIFF'); h.setUint32(4, 36 + pcm.byteLength, true); s(8, 'WAVEfmt ');
  h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true);
  h.setUint32(24, RATE, true); h.setUint32(28, RATE * 4, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true);
  s(36, 'data'); h.setUint32(40, pcm.byteLength, true);
  return new Blob([h.buffer, pcm], { type: 'audio/wav' });
}
