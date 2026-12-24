// Confere as contas de src/lib/farm.js: node scripts/test-farm.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parts, make, isOpen, nextOpen, lastOpen, outlook, bestPlans, endOf } from '../src/lib/farm.js';

const S = ['spring', 'summer', 'fall', 'winter'];
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const crops = read('crops.json').map((c) => ({ ...c, seasons: c.season.map((s) => S.indexOf(s)) }));
const days = new Set(read('festivals.json').filter((f) => f.shut).map((f) => S.indexOf(f.season) * 100 + f.day));
const shut = (n) => { const p = parts(n); return days.has(p.s * 100 + p.d); };
const crop = (id) => crops.find((c) => c.id === id);
const D = (n) => parts(n).d;

// lojas: Primavera 1 é festival; o mercado fecha terça e domingo; o Won só em festival
assert.equal(D(nextOpen('supermarket', 0, shut)), 2);
assert.equal(isOpen('supermarket', make(1, 0, 3), shut), false); // terça
assert.equal(isOpen('won_shop', make(1, 0, 3), shut), true);
assert.equal(isOpen('won_shop', make(1, 0, 8), shut), false);
assert.equal(isOpen('supermarket', make(1, 0, 14), shut), true); // Ação de Graças não fecha
assert.equal(D(lastOpen('supermarket', make(1, 0, 8), shut)), 7);

// tomate plantado no dia 2 do verão: 11, 15, 19, 23, 27; a última rega útil é a do dia 26
const t = outlook(crop('tomato'), { from: make(1, 1, 2), ready: make(1, 1, 11) });
assert.deepEqual([t.n, D(t.last), D(t.water)], [5, 27, 26]);
// colheu tarde: a conta anda junto
assert.equal(outlook(crop('tomato'), { from: make(1, 1, 2), ready: make(1, 1, 28) }).n, 1);
assert.equal(outlook(crop('tomato'), { from: make(1, 1, 2), ready: make(1, 2, 1) }).n, 0);
assert.equal(outlook(crop('tomato'), { from: make(1, 1, 2), ready: make(1, 1, 11), house: true }).n, Infinity);
// não dá tempo
assert.equal(outlook(crop('pineapple'), { from: make(1, 1, 15), ready: make(1, 1, 15) + 20 }).n, 0);
// capim atravessa até o fim do outono e não pede rega
assert.equal(endOf(crop('grass'), make(1, 0, 5)), make(1, 2, 30));
assert.equal(outlook(crop('grass'), { from: make(1, 0, 5), ready: make(1, 0, 16) }).water, null);

for (let s = 0; s < 3; s++) {
  const list = bestPlans(crops, make(1, s, 1), shut);
  assert.ok(list.length);
  for (const p of list) {
    assert.ok(p.picks.every((n) => n <= make(1, s, 30)));
    assert.ok(isOpen(p.c.shop, p.start, shut));
    for (const e of p.early) assert.ok(e.by >= p.start && e.by < e.n && isOpen(p.c.shop, e.by, shut));
  }
  console.log(S[s], list.map((p) => `${p.c.id} ${p.profit}G [${p.plants.map(D)}>${p.picks.map(D)}]${p.early.length ? ' antes: ' + p.early.map((e) => `${D(e.n)}<=${D(e.by)}`) : ''}`).join('\n   '));
}
assert.equal(bestPlans(crops, make(1, 3, 1), shut).length, 0);
console.log('ok');
