// Contas da fazenda sem tela: datas do jogo, lojas de sementes e planos de plantio.
// Dias de crescimento, folgas e horários lidos no código do jogo (veja crops.json e festivals.json).
export const YEAR = 120; // 4 estações de 30 dias
export const TILES = 9; // um saquinho semeia 3x3

// dia absoluto n: 0 = 1 de primavera do ano 1 (um domingo no jogo)
export const parts = (n) => ({ y: Math.floor(n / YEAR) + 1, s: Math.floor((n % YEAR) / 30), d: (n % 30) + 1, wd: n % 7 });
export const make = (y, s, d) => (y - 1) * YEAR + s * 30 + (d - 1);
export const seasonOf = (n) => Math.floor(n / 30); // conta as estações sem voltar a zero

// quem vende sementes. O Won só fecha em festival e aparece no dia 3 do primeiro ano.
export const SELLERS = {
  supermarket: { closed: [0, 2], from: 0 },
  won_shop: { closed: [], from: 2 },
};
export const isOpen = (shop, n, shut) => n >= SELLERS[shop].from && !SELLERS[shop].closed.includes(parts(n).wd) && !shut(n);
export function nextOpen(shop, n, shut) { while (!isOpen(shop, n, shut)) n++; return n; }
/** último dia em que a loja abre, de n para trás; null se nenhum a partir de min */
export function lastOpen(shop, n, shut, min = 0) { for (; n >= min; n--) if (isOpen(shop, n, shut)) return n; return null; }

/** último dia em que a planta vive no campo. O capim atravessa as estações e só para no inverno. */
export function endOf(c, from) {
  let s = seasonOf(from);
  while (c.seasons.length > 1 && c.seasons.includes((s + 1) % 4)) s++;
  return s * 30 + 29;
}

/** colheitas que ainda cabem, sendo `ready` o dia da próxima (na estufa não há limite) */
export function harvests(c, ready, end) {
  if (end === Infinity) return { first: ready, n: Infinity, last: null };
  if (ready > end) return { first: ready, n: 0, last: null };
  const n = c.regrow ? 1 + Math.floor((end - ready) / c.regrow) : 1;
  return { first: ready, n, last: ready + (n - 1) * (c.regrow || 0) };
}

/** situação de uma plantação anotada: o que falta colher e até que dia vale a pena regar */
export function outlook(c, job) {
  const end = job.house ? Infinity : endOf(c, job.from);
  const h = harvests(c, job.ready, end);
  // depois da última colheita não há o que esperar; uma planta madura já não cresce
  const water = c.dry ? null : h.n === Infinity ? Infinity : h.n ? h.last - 1 : null;
  return { ...h, end, water };
}

/** o melhor que cada semente da estação rende por canteiro de 9 covas, comprando a partir de `from` */
export function bestPlans(crops, from, shut) {
  const { s } = parts(from), end = seasonOf(from) * 30 + 29, out = [];
  for (const c of crops) {
    if (!c.price || !c.seed || c.luck || !c.seasons.includes(s)) continue;
    const start = nextOpen(c.shop, from, shut);
    const plants = [], picks = [];
    if (c.regrow) {
      const h = harvests(c, start + c.days, end);
      if (h.n) { plants.push(start); for (let i = 0; i < h.n; i++) picks.push(h.first + i * c.regrow); }
    } else {
      for (let n = start; n + c.days <= end; n += c.days) { plants.push(n); picks.push(n + c.days); }
    }
    if (!plants.length) continue;
    // replantar no dia da colheita com a loja fechada: até quando comprar a semente
    const early = plants.slice(1).filter((n) => !isOpen(c.shop, n, shut)).map((n) => ({ n, by: lastOpen(c.shop, n, shut, start) }));
    out.push({ c, start, plants, picks, early, cost: plants.length * c.seed, profit: picks.length * TILES * c.price - plants.length * c.seed });
  }
  return out.sort((a, b) => b.profit - a.profit);
}
