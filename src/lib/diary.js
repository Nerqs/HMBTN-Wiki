// Diário do jogo: tudo fica guardado neste aparelho (localStorage).
import { DIARY } from '../i18n/diary.js';
import { paintArt } from './art-client.js';
import { YEAR, TILES, SELLERS, parts, make, seasonOf, isOpen, nextOpen, lastOpen, harvests, outlook, endOf, bestPlans } from './farm.js';

const COST = [1000, 2000, 3000, 5000];
const KEY = 'diary';
// dias até nascer ou crescer, e o que vem depois. Lidos nos contadores que o jogo soma a cada noite
// (galinha: ovo até 3, pinto até 10; bezerro até 28; cordeiro até 14; gestação de 1 até 21).
// Os guias dizem 21 dias de gestação: conferir no jogo se o parto aparece na mesma manhã.
const ANIMAL = {
  egg: { days: 3, next: 'chick', icon: '🥚' }, chick: { days: 7, icon: '🐤' },
  cow: { days: 20, next: 'calf', icon: '🐄' }, calf: { days: 28, icon: '🐮' },
  sheep: { days: 20, next: 'lamb', icon: '🐑' }, lamb: { days: 14, icon: '🐏' },
};

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export function initDiary() {
  const root = document.getElementById('diary');
  if (!root) return;
  const D = JSON.parse(document.getElementById('diary-data').textContent);
  const T = DIARY[D.lang];
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const st = Object.assign({ now: 0, partner: null, todo: {}, notes: {}, jobs: [], hearts: {} }, load());
  // migra a data escolhida no widget antigo
  if (!localStorage.getItem(KEY)) {
    try { const old = JSON.parse(localStorage.getItem('today')); if (old) st.now = make(1, ['spring', 'summer', 'fall', 'winter'].indexOf(old.s), old.d); } catch {}
  }
  // plantações anotadas antes de 24/12/2026 não guardavam a planta, só o nome e o desenho, e usavam dias de outro guia
  const cropOf = (j) => D.crops.find((c) => c.id === j.crop);
  st.jobs = st.jobs.filter((j) => {
    if (j.kind !== 'crop' || j.crop) return true;
    const c = D.crops.find((x) => x.art === j.art) || D.crops.find((x) => x.name === j.name);
    if (!c) return false;
    if (Math.abs(j.ready - j.from - c.days) <= 1) j.ready = j.from + c.days;
    j.crop = c.id;
    delete j.dies; delete j.last; delete j.regrow;
    return true;
  });
  let view = st.now;
  const save = () => localStorage.setItem(KEY, JSON.stringify(st));

  const festOn = (s, d) => D.fest.filter((f) => f.s === s && f.d === d);
  // aniversários: quem cai no dia do seu passa para o dia seguinte (como no jogo); o seu entra na lista
  let BD = D.bday;
  function bdays() {
    const me = st.me;
    BD = D.bday.map((b) => (me && b.s === me.s && b.d === me.d ? { ...b, s: me.d === 30 ? (me.s + 1) % 4 : me.s, d: me.d === 30 ? 1 : me.d + 1, moved: true } : b));
    if (me) BD.push({ id: 'me', name: T.you, s: me.s, d: me.d, me: true });
  }
  bdays();
  const bdayOn = (s, d) => BD.filter((b) => b.s === s && b.d === d);
  // nem todo festival fecha as lojas (Ação de Graças, lua cheia e fim de ano não fecham)
  const isHoliday = (n) => { const p = parts(n); return festOn(p.s, p.d).some((f) => f.shut); };
  const label = (n) => { const p = parts(n); return D.lang === 'en' ? `${D.seasons[p.s]} ${p.d}` : `${p.d} ${D.lang === 'es' ? 'de' : 'de'} ${D.seasons[p.s].toLowerCase()}`; };
  const dayName = (n) => `${label(n)} (${T.weekdays[parts(n).wd].toLowerCase()})`;
  const when = (n) => { const k = n - st.now; return k >= 0 && k <= 7 ? `${T.inDays(k)} (${T.weekdays[parts(n).wd].toLowerCase()})` : label(n); };

  // dias bons para corações do par escolhido, a partir de n
  function specialDays(g, from, count) {
    if (!g) return [];
    const out = [];
    for (let n = from; n < from + YEAR && out.length < count; n++) {
      const p = parts(n);
      if (BD.some((b) => b.id === g.id && b.s === p.s && b.d === p.d)) out.push({ n, icon: '🎂', text: `${T.legend.birthday}: ${g.name}`, tip: T.bdayToday });
      for (const f of festOn(p.s, p.d)) if (f.romance) out.push({ n, icon: '🎉', text: f.name, tip: f.desc, href: f.href });
      for (const f of festOn(parts(n + 1).s, parts(n + 1).d)) if (f.romance && f.eve) out.push({ n, icon: '💌', text: `${T.tomorrow}: ${f.name}`, tip: f.desc, href: f.href });
    }
    return out;
  }
  const girl = () => D.girls.find((g) => g.id === st.partner);

  // ---------- cabeçalho ----------
  function head() {
    const p = parts(view);
    $('dy-wd').textContent = T.weekdays[p.wd];
    $('dy-day').textContent = String(p.d);
    const se = $('dy-season');
    se.textContent = D.seasons[p.s];
    se.className = 'season s-' + ['spring', 'summer', 'fall', 'winter'][p.s];
    $('dy-year').textContent = `${T.year} ${p.y}`;
    $('dy-planning').hidden = view === st.now;
    $('dy-set-s').value = String(p.s); $('dy-set-d').value = String(p.d); $('dy-set-y').value = String(p.y);
    root.dataset.season = ['spring', 'summer', 'fall', 'winter'][p.s];
  }

  // ---------- o que acontece ----------
  function events() {
    const box = $('dy-events');
    box.replaceChildren();
    const p = parts(view), q = parts(view + 1);
    const add = (icon, art, title, sub, href, extra) => {
      const a = el(href ? 'a' : 'div', 'ev' + (extra ? ' ' + extra : ''));
      if (href) a.href = href;
      const ic = el('span', 'art art-m', icon); if (art) ic.dataset.art = art;
      const tx = el('span', 'ev-text'); tx.append(el('strong', null, title)); if (sub) tx.append(el('small', 'muted', sub));
      a.append(ic, tx); box.append(a);
    };
    for (const f of festOn(p.s, p.d)) add('🎉', null, f.name, `${f.place} · ${f.desc}`, f.href);
    for (const b of bdayOn(p.s, p.d)) b.me ? add('🎂', null, T.myBdayToday) : add('🎂', `face:${b.id}`, `${T.legend.birthday}: ${b.name}`, null, b.href);
    for (const f of festOn(q.s, q.d)) add('🎉', null, `${T.tomorrow}: ${f.name}`, f.eve ? f.desc : f.place, f.href, 'ev-soon');
    for (const b of bdayOn(q.s, q.d)) add('🎂', `face:${b.id}`, `${T.tomorrow}: ${T.legend.birthday} ${b.name}`, null, b.href, 'ev-soon');
    if (!box.children.length) box.append(el('p', 'muted', T.nothing));
    const closed = $('dy-closed');
    if (isHoliday(view)) closed.textContent = '🔒 ' + T.festivalClosed;
    else {
      const list = [...D.closed[p.wd]];
      if (p.wd === 1 && p.s === 1) list.push('kai_house');
      closed.textContent = list.length ? `🔒 ${T.closed}: ${list.map((x) => D.places[x]).join(', ')}` : '';
    }
    sellers();
  }

  // ---------- quem vende sementes hoje ----------
  function sellers() {
    $('dy-shops').replaceChildren(el('strong', null, `🛒 ${T.seedsToday}`), ...Object.keys(SELLERS).map((shop) => {
      const open = isOpen(shop, view, isHoliday);
      const li = el('span', 'seller' + (open ? ' seller-on' : ''));
      const back = nextOpen(shop, view, isHoliday);
      li.append(el('b', null, D.places[shop]), ' ', open ? T.sellerOpen[shop] : view < SELLERS[shop].from ? T.sellerArrives(label(back)) : T.sellerClosed(dayName(back)));
      return li;
    }));
  }

  // ---------- o que plantar na estação ----------
  let bestAll = false, bestView = null;
  const list = (days) => T.join(days.map((n) => parts(n).d));
  function best() {
    const box = $('dy-best'), p = parts(view), season = D.seasons[p.s];
    if (bestView !== view) { box.open = p.d === 1; bestView = view; bestAll = false; }
    box.classList.toggle('best-hot', p.d === 1);
    $('dy-best-title').textContent = T.bestTitle(season.toLowerCase());
    const body = $('dy-best-body');
    if (p.s === 3) { body.replaceChildren(el('p', null, T.bestWinter)); return; }
    const plans = bestPlans(D.crops, view, isHoliday);
    if (!plans.length) { body.replaceChildren(el('p', null, T.bestLate)); return; }
    const rows = plans.slice(0, bestAll ? plans.length : 3).map(({ c, plants, picks, early, cost, profit }) => {
      const row = el('div', 'job best-row');
      const ic = el('span', 'art art-m', '🌱'); if (c.art) ic.dataset.art = c.art;
      const tx = el('span', 'ev-text');
      const a = el('a', 'job-link', c.name); a.href = D.itemHref.replace('ID', c.game);
      const top = el('span', 'best-top'); top.append(a, el('b', 'best-gain', T.gain(profit)));
      const first = parts(plants[0]).d, last = parts(picks.at(-1)).d;
      tx.append(top,
        el('small', null, c.regrow
          ? picks.length > 1 ? T.bestRegrow(first, parts(picks[0]).d, c.regrow, picks.length, last) : T.bestOnce(first, last)
          : plants.length > 1 ? T.bestAgain(first, c.days, list(plants.slice(1)), picks.length, last) : T.bestOnce(first, last)),
        el('small', 'muted', T.bestCost(D.places[c.shop], plants.length, cost)));
      if (early.length) tx.append(el('small', 'warn', T.bestEarly(D.places[c.shop], early.map((e) => [parts(e.n).d, parts(e.by).d]))));
      if (c.locked) tx.append(el('small', 'muted', `🔒 ${c.note}`));
      row.append(ic, tx);
      if (view === st.now) {
        const b = el('button', 'chip', T.planted); b.type = 'button';
        b.addEventListener('click', () => { openCrop(c.id); forms.crop.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
        row.append(b);
      }
      return row;
    });
    body.replaceChildren(...rows);
    if (plans.length > 3) {
      const more = el('button', 'link', bestAll ? T.bestLess : T.bestMore(plans.length)); more.type = 'button';
      more.addEventListener('click', () => { bestAll = !bestAll; best(); });
      body.append(more);
    }
    body.append(el('p', 'muted small', T.bestNote));
    paintArt(body);
  }

  // ---------- virada de estação ----------
  function turn() {
    const box = $('dy-turn'), now = seasonOf(st.now);
    const old = st.jobs.filter((j) => j.kind === 'crop' && !j.house && st.now > endOf(cropOf(j), j.from) && j.kept !== now);
    box.hidden = !old.length;
    if (!old.length) return;
    const names = old.map((j) => cropOf(j).name);
    const yes = el('button', 'btn', T.turnRemove); yes.type = 'button';
    yes.addEventListener('click', () => { st.jobs = st.jobs.filter((j) => !old.includes(j)); save(); draw(); });
    const no = el('button', 'btn btn-ghost', T.turnKeep); no.type = 'button';
    no.addEventListener('click', () => { old.forEach((j) => { j.kept = now; }); save(); draw(); });
    const row = el('div', 'row'); row.append(yes, no);
    box.replaceChildren(el('h2', null, `🌱 ${T.turnTitle(D.seasons[parts(st.now).s].toLowerCase())}`), el('p', null, T.turnAsk(T.join([...new Set(names)]))));
    if (old.some((j) => cropOf(j).dry)) box.append(el('p', 'muted small', T.turnGrass));
    box.append(row);
  }

  // ---------- lembretes ----------
  function jobs() {
    const box = $('dy-jobs');
    box.replaceChildren();
    const over = (j) => (j.kind === 'crop' && !cropLook(j).n ? 1 : 0);
    const list = st.jobs.slice().sort((a, b) => over(a) - over(b) || a.ready - b.ready);
    if (!list.length) box.append(el('p', 'muted', T.noReminders));
    for (const j of list) {
      if (j.kind === 'crop') { box.append(cropRow(j)); continue; }
      const due = j.ready <= view;
      const row = el('div', 'job' + (due ? ' job-due' : ''));
      const ic = el('span', 'art art-m', j.kind === 'tool' ? '⚒️' : j.kind === 'animal' ? ANIMAL[j.what].icon : '📝');
      if (j.art) ic.dataset.art = j.art;
      const tx = el('span', 'ev-text');
      let title;
      if (j.kind === 'tool') title = due ? T.toolReady(j.name) : T.toolWait(j.name, when(j.ready));
      else if (j.kind === 'animal') title = `${due ? T.animalDue[j.what] : T.animalWait[j.what]}${j.name ? ` (${j.name})` : ''}${due ? '' : ` · ${when(j.ready)}`}`;
      else title = due ? j.name : `${j.name} · ${when(j.ready)}`;
      // a ferramenta abre a página do item
      const item = /^item:(\d+)$/.exec(j.art || '')?.[1];
      const head = el(item ? 'a' : 'strong', item ? 'job-link' : null, title);
      if (item) head.href = D.itemHref.replace('ID', item);
      tx.append(head);
      if (j.kind === 'tool' && j.cost) tx.append(el('small', 'muted', j.cost));
      const next = due && j.kind === 'animal' && ANIMAL[j.what].next;
      const btn = el('button', 'chip', due ? '✓ ' + T.done : T.remove);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        st.jobs = st.jobs.filter((x) => x !== j);
        save(); jobs(); cal();
      });
      row.append(ic, tx);
      if (next) {
        const grow = el('button', 'chip', T.animalBorn);
        grow.type = 'button';
        // conta do dia em que nasceu, mesmo que o aviso seja visto depois
        grow.addEventListener('click', () => {
          Object.assign(j, { what: next, from: j.ready, ready: j.ready + ANIMAL[next].days });
          save(); jobs(); cal();
        });
        row.classList.add('job-wrap');
        row.append(grow);
      }
      row.append(btn); box.append(row);
    }
    paintArt(box);
  }
  // uma colheita atrasada empurra as próximas
  const cropLook = (j) => outlook(cropOf(j), { ...j, ready: Math.max(j.ready, view) });
  // dá para plantar de novo no dia da colheita? E a loja vende nesse dia?
  function replant(c, day, end) {
    if (c.regrow || day + c.days > end) return null;
    const shop = D.places[c.shop];
    if (isOpen(c.shop, day, isHoliday)) return { text: T.replantOk(dayName(day), shop, label(day + c.days)) };
    const by = lastOpen(c.shop, day - 1, isHoliday, view);
    if (by != null) return { warn: true, text: T.replantEarly(dayName(day), shop, dayName(by)) };
    const next = nextOpen(c.shop, day, isHoliday);
    return { warn: true, text: next + c.days > end ? T.replantNo(shop, dayName(next)) : T.replantLate(shop, dayName(next)) };
  }
  function cropRow(j) {
    const c = cropOf(j), o = cropLook(j), due = o.n > 0 && j.ready <= view, dead = view > o.end;
    const row = el('div', 'job job-wrap' + (due ? ' job-due' : o.n ? '' : ' job-over'));
    const ic = el('span', 'art art-m', '🌱'); if (c.art) ic.dataset.art = c.art;
    const tx = el('span', 'ev-text');
    const head = el('a', 'job-link', dead ? T.cropGone(c.name) : due ? T.cropReady(c.name) : o.n ? T.cropWait(c.name, when(j.ready)) : c.name);
    head.href = D.itemHref.replace('ID', c.game);
    tx.append(head);
    const say = (t, cls = 'muted') => tx.append(el('small', cls, t));
    if (dead) { /* o título já diz */ }
    else if (!o.n) j.got ? say(`✅ ${T.cropOver}`, 'ok') : say(T.cropDies, 'warn');
    else {
      if (c.regrow && o.n > 1 && o.n < Infinity) say(T.harvestsLeft(o.n, label(o.last)));
      else if (c.regrow && o.n === 1) say(T.harvestsLeft(1));
      if (c.dry) say(T.noWater);
      else if (o.n === Infinity) say(c.regrow ? T.houseEvery(c.regrow) : T.waterUntil(label(j.ready - 1)));
      else if (view > o.water) say(`✅ ${T.stopWater}`, 'ok');
      else say(due ? T.waterToday(label(o.water)) : T.waterUntil(label(o.water)));
      const again = j.house ? null : replant(c, Math.max(j.ready, view), o.end);
      if (again) say(again.text, again.warn ? 'warn' : 'muted');
    }
    if (j.house) say(`🏠 ${T.inHouseShort}`);
    row.append(ic, tx);
    const btns = el('span', 'job-btns');
    const button = (text, act) => { const b = el('button', 'chip', text); b.type = 'button'; b.addEventListener('click', () => { act(); save(); jobs(); cal(); }); btns.append(b); };
    const drop = () => { st.jobs = st.jobs.filter((x) => x !== j); };
    if (due && j.ready <= st.now) {
      const day = Math.max(j.ready, Math.min(view, st.now));
      button(`✓ ${T.picked}`, () => { if (c.regrow) { j.ready = day + c.regrow; j.got = (j.got || 0) + 1; } else drop(); });
      if (!c.regrow && day + c.days <= o.end) button(T.pickedAgain, () => { j.from = day; j.ready = day + c.days; });
    }
    button(T.remove, drop);
    row.append(btns);
    return row;
  }
  // dias em que o calendário marca a plantação: a próxima colheita e as seguintes que ainda cabem
  function cropDays(j) {
    const c = cropOf(j), o = outlook(c, j);
    const n = o.n === Infinity ? (c.regrow ? 15 : 1) : o.n;
    return Array.from({ length: n }, (_, i) => j.ready + i * (c.regrow || 0));
  }
  function toolReady(from) {
    let n = from + 3;
    while (parts(n).wd === 4 || isHoliday(n)) n++;
    return n;
  }
  // o que o formulário descreve: plantada hoje, em outro dia, já adulta (colhida no dia tal) ou madura
  function cropJob() {
    const f = forms.crop.elements, c = D.crops.find((x) => x.id === f.crop.value);
    if (!c) return null;
    const mode = f.mode.value, day = mode === 'past' || mode === 'adult' ? seasonOf(st.now) * 30 + Number(f.day.value) - 1 : st.now;
    const ready = mode === 'ripe' ? st.now : day + (mode === 'adult' ? c.regrow : c.days);
    return { c, mode, job: { kind: 'crop', crop: c.id, name: c.name, art: c.art, from: day, ready, house: f.house.checked || c.seasons.includes(-1), got: mode === 'adult' ? 1 : 0 } };
  }
  function planText({ c, mode, job }) {
    const out = [], late = job.ready < st.now, ready = Math.max(job.ready, st.now), end = job.house ? Infinity : endOf(c, job.from);
    const h = harvests(c, ready, end);
    if (job.house) return [T.planHouse(label(ready), c.regrow)];
    if (!h.n) return [mode === 'adult' ? T.adultNone : T.planNo(c.days, end - job.from)];
    if (mode === 'ripe' || late) out.push(T.planRipe);
    if (!c.regrow) { if (mode !== 'ripe' && !late) out.push(T.planOne(label(h.first))); }
    else if (h.n === 1) out.push(mode === 'today' ? T.planFew(label(h.first)) : T.planLast(label(h.first)));
    else out.push(T.planMany(label(h.first), h.n, label(h.last)));
    if (mode === 'today' && c.price && c.seed && !c.luck) { const bag = TILES * h.n * c.price; out.push(T.planMoney(bag, c.seed, bag - c.seed)); }
    out.push(c.dry ? T.noWater : h.last > st.now ? T.planStop(label(h.last - 1)) : `✅ ${T.stopWater}`);
    const again = replant(c, ready, end);
    if (again) out.push(again.text);
    return out;
  }
  const forms = { tool: $('f-tool'), crop: $('f-crop'), animal: $('f-animal'), custom: $('f-custom') };
  const tSel = forms.tool.elements.tool, lSel = forms.tool.elements.lvl, cSel = forms.crop.elements.crop;
  D.tools.forEach((t, i) => tSel.append(new Option(t.names[0], String(i))));
  T.levels.forEach((l, i) => lSel.append(new Option(l, String(i))));
  const showCost = () => { $('f-tool-cost').textContent = T.toolCost(COST[lSel.value], D.ores[lSel.value]); };
  lSel.addEventListener('change', showCost); showCost();
  const hBox = forms.crop.elements.house, mSel = forms.crop.elements.mode, dSel = forms.crop.elements.day;
  function cropOptions() {
    cSel.replaceChildren();
    const s = parts(st.now).s, house = hBox.checked;
    for (const c of D.crops) if (house ? c.seasons.length : c.seasons.includes(s)) cSel.append(new Option(c.name, c.id));
    showPlan();
  }
  function showPlan() {
    const c = D.crops.find((x) => x.id === cSel.value), box = $('f-crop-plan');
    // só quem renasce tem "última colheita"
    const adult = mSel.querySelector('[value=adult]');
    adult.disabled = adult.hidden = !c?.regrow;
    if (adult.disabled && mSel.value === 'adult') mSel.value = 'today';
    const back = mSel.value === 'past' || mSel.value === 'adult';
    $('f-crop-day').hidden = !back;
    $('f-crop-day-label').textContent = mSel.value === 'adult' ? T.dayPicked : T.dayPlanted;
    const plan = cropJob();
    box.replaceChildren(...(plan ? planText(plan) : []).map((t) => el('p', null, t)));
  }
  function openCrop(id) {
    Object.values(forms).forEach((f) => (f.hidden = true));
    mSel.value = 'today'; hBox.checked = false;
    const today = parts(st.now).d;
    dSel.replaceChildren(...Array.from({ length: today }, (_, i) => new Option(String(today - i), String(today - i))));
    cropOptions();
    if (id) { cSel.value = id; showPlan(); }
    forms.crop.hidden = false;
  }
  [cSel, mSel, dSel].forEach((x) => x.addEventListener('change', showPlan));
  hBox.addEventListener('change', cropOptions);
  const aSel = forms.animal.elements.what;
  Object.keys(ANIMAL).forEach((k) => aSel.append(new Option(T.animals[k], k)));
  function animalPlan() {
    const k = aSel.value, days = ANIMAL[k].days;
    $('f-animal-plan').replaceChildren(...[`${T.animalWait[k]}: ${T.animalPlan(days, label(st.now + days))}`, T.animalNote[k]].filter(Boolean).map((t) => el('p', null, t)));
  }
  aSel.addEventListener('change', animalPlan);
  root.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
    Object.values(forms).forEach((f) => (f.hidden = true));
    if (b.dataset.open === 'crop') return openCrop();
    if (b.dataset.open === 'animal') animalPlan();
    forms[b.dataset.open].hidden = false;
  }));
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { b.closest('form').hidden = true; }));
  forms.tool.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = D.tools[tSel.value], lv = Number(lSel.value);
    st.jobs.push({ kind: 'tool', name: t.names[lv + 1], art: `item:${t.base + lv + 1}`, cost: T.toolCost(COST[lv], D.ores[lv]), from: st.now, ready: toolReady(st.now) });
    forms.tool.hidden = true; save(); jobs(); cal();
  });
  forms.crop.addEventListener('submit', (e) => {
    e.preventDefault();
    const plan = cropJob();
    if (!plan) return;
    st.jobs.push(plan.job);
    forms.crop.hidden = true; save(); jobs(); cal();
  });
  forms.animal.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = forms.animal.elements;
    st.jobs.push({ kind: 'animal', what: f.what.value, name: f.label.value.trim().slice(0, 20), from: st.now, ready: st.now + ANIMAL[f.what.value].days });
    forms.animal.reset(); forms.animal.hidden = true; save(); jobs(); cal();
  });
  forms.custom.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = forms.custom.elements;
    st.jobs.push({ kind: 'custom', name: f.label.value.trim().slice(0, 80), from: st.now, ready: st.now + Math.max(1, Number(f.days.value) || 1) });
    forms.custom.reset(); forms.custom.hidden = true; save(); jobs(); cal();
  });

  // ---------- planos e anotações ----------
  function todo() {
    const ul = $('dy-todo');
    ul.replaceChildren();
    for (const item of st.todo[view] || []) {
      const li = el('li', item.done ? 'done' : '');
      const lab = el('label');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!item.done;
      cb.addEventListener('change', () => { item.done = cb.checked; li.className = item.done ? 'done' : ''; save(); });
      lab.append(cb, el('span', null, item.t));
      const x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T.remove);
      x.addEventListener('click', () => { st.todo[view] = st.todo[view].filter((i) => i !== item); if (!st.todo[view].length) delete st.todo[view]; save(); todo(); });
      li.append(lab, x); ul.append(li);
    }
    $('dy-notes').value = st.notes[view] || '';
  }
  $('dy-todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('dy-todo-in').value.trim();
    if (!v) return;
    (st.todo[view] ||= []).push({ t: v.slice(0, 120), done: false });
    $('dy-todo-in').value = ''; save(); todo(); cal();
  });
  $('dy-notes').addEventListener('input', (e) => {
    const v = e.target.value;
    if (v.trim()) st.notes[view] = v; else delete st.notes[view];
    save();
  });

  // ---------- par romântico ----------
  function partner() {
    const g = girl();
    $('dy-pick').hidden = !!g;
    const box = $('dy-girl');
    box.replaceChildren();
    if (!g) return;
    const top = el('div', 'girl-top');
    const face = el('a', 'art art-xl', '💗'); face.dataset.art = `face:${g.id}`; face.href = g.href;
    const nm = el('div');
    const a = el('a', 'girl-name', g.name); a.href = g.href;
    const ch = el('button', 'chip', T.change); ch.type = 'button';
    ch.addEventListener('click', () => { st.partner = null; save(); partner(); cal(); });
    nm.append(a, el('br'), ch);
    top.append(face, nm); box.append(top);

    const p = parts(view), q = parts(view + 1);
    const bday = BD.find((b) => b.id === g.id);
    if (bday.s === p.s && bday.d === p.d) box.append(el('p', 'tip tip-hot', '🎂 ' + T.bdayToday));
    else if (bday.s === q.s && bday.d === q.d) box.append(el('p', 'tip tip-hot', '🎂 ' + T.bdayTomorrow));
    for (const s of specialDays(g, view, 3).filter((s) => s.n === view && s.icon !== '🎂')) box.append(el('p', 'tip tip-hot', `${s.icon} ${s.text}: ${s.tip}`));
    box.append(el('p', 'tip', '💬 ' + T.dailyTip));

    box.append(el('h3', null, T.lovesTitle));
    const chips = el('div', 'chips g-loved');
    for (const it of g.loves) {
      const c = el('a', 'chip'); c.href = it.href;
      const ic = el('span', 'art art-s'); ic.dataset.art = `item:${it.id}`;
      c.append(ic, it.name); chips.append(c);
    }
    box.append(chips);

    box.append(el('h3', null, T.whereTitle));
    box.append(el('p', 'small', [g.places.join(', '), g.note].filter(Boolean).join(' · ')));

    box.append(el('h3', null, T.specialDays));
    const ul = el('ul', 'special');
    for (const s of specialDays(g, st.now, 5)) {
      const li = el('li');
      const w = el('span', 'when', when(s.n));
      const t = s.href ? el('a', null, s.text) : el('span', null, s.text);
      if (s.href) t.href = s.href;
      li.append(w, ` ${s.icon} `, t); ul.append(li);
    }
    box.append(ul);

    if (g.events.length) {
      box.append(el('h3', null, T.heartEvents));
      box.append(el('p', 'muted small', T.heartHelp));
      const seen = (st.hearts[g.id] ||= []);
      const ev = el('ul', 'todo hearts');
      g.events.forEach((e, i) => {
        const li = el('li', seen.includes(i) ? 'done' : '');
        const lab = el('label');
        const cb = el('input'); cb.type = 'checkbox'; cb.checked = seen.includes(i);
        cb.addEventListener('change', () => {
          st.hearts[g.id] = cb.checked ? [...new Set([...seen, i])] : seen.filter((x) => x !== i);
          save(); partner();
        });
        lab.append(cb, el('span', `heart h-${e.heart || 'special'}`, '♥'), el('span', null, `${T.heartNames[e.heart] ?? ''}: ${e.text}`));
        li.append(lab); ev.append(li);
      });
      box.append(ev);
    }
    paintArt(box);
  }
  root.querySelectorAll('[data-girl]').forEach((b) => b.addEventListener('click', () => { st.partner = b.dataset.girl; save(); partner(); cal(); }));

  // ---------- calendário da estação ----------
  function cal() {
    const box = $('dy-cal');
    box.replaceChildren();
    const p = parts(view), first = make(p.y, p.s, 1);
    const head = el('div', 'cal-title');
    head.append(el('span', null, `${T.year} ${p.y}`), el('span', 'cal-season', D.seasons[p.s]));
    box.append(head);
    const grid = el('div', 'cal-grid');
    T.wd.forEach((w, i) => grid.append(el('span', 'cal-wd' + (i === 0 ? ' sun' : i === 6 ? ' sat' : ''), w)));
    for (let i = 0; i < parts(first).wd; i++) grid.append(el('span', 'cal-empty'));
    const g = girl();
    const picks = new Set(st.jobs.flatMap((j) => (j.kind === 'crop' ? cropDays(j) : [j.ready])));
    const hearts = new Set(specialDays(g, first, 60).map((s) => s.n));
    for (let d = 1; d <= 30; d++) {
      const n = first + d - 1;
      const b = el('button', 'cal-day'); b.type = 'button';
      b.append(el('span', 'cal-n', String(d)));
      const dots = el('span', 'cal-dots');
      const wdn = parts(n).wd;
      if (wdn === 0) b.classList.add('sun'); else if (wdn === 6) b.classList.add('sat');
      if (festOn(p.s, d).length) b.classList.add('cal-fest');
      if (bdayOn(p.s, d).length) dots.append(el('span', 'dot dot-b'));
      if (hearts.has(n)) dots.append(el('span', 'dot dot-h'));
      if (picks.has(n) || (st.todo[n] || []).length) dots.append(el('span', 'dot dot-r'));
      b.append(dots);
      if (n === st.now) b.classList.add('cal-today');
      if (n === view) b.classList.add('cal-view');
      if (n < st.now) b.classList.add('cal-past');
      const tips = [...festOn(p.s, d).map((f) => f.name), ...bdayOn(p.s, d).map((x) => `${T.legend.birthday}: ${x.name}`)];
      b.title = tips.join(' · ');
      b.setAttribute('aria-label', `${label(n)}${tips.length ? ' · ' + b.title : ''}`);
      b.addEventListener('click', () => { view = n; draw(); root.scrollIntoView({ behavior: 'smooth' }); });
      grid.append(b);
    }
    box.append(grid);
  }

  // ---------- navegação ----------
  function draw() { head(); turn(); best(); events(); jobs(); todo(); partner(); cal(); paintArt(root); }
  $('dy-sleep').addEventListener('click', () => {
    const from = st.now;
    const left = (st.todo[from] || []).filter((i) => !i.done);
    st.now = from + 1;
    if (left.length) {
      st.todo[st.now] = [...(st.todo[st.now] || []), ...left];
      st.todo[from] = st.todo[from].filter((i) => i.done);
      if (!st.todo[from].length) delete st.todo[from];
    }
    view = st.now; save(); draw();
  });
  $('dy-back').addEventListener('click', () => { if (view > 0) { view--; if (view < st.now) st.now = view; save(); draw(); } });
  $('dy-today').addEventListener('click', () => { view = st.now; draw(); });
  const setDate = () => { st.now = view = make(Number($('dy-set-y').value), Number($('dy-set-s').value), Number($('dy-set-d').value)); save(); draw(); };
  ['dy-set-s', 'dy-set-d', 'dy-set-y'].forEach((id) => $(id).addEventListener('change', setDate));
  // seu aniversário
  function meNote() {
    const moved = BD.filter((b) => b.moved);
    $('dy-me-note').textContent = moved.length ? T.bdayMoved(moved.map((b) => b.name).join(', '), moved[0].d) : '';
  }
  if (st.me) { $('dy-me-s').value = String(st.me.s); $('dy-me-d').value = String(st.me.d); }
  const setMe = () => {
    const sv = $('dy-me-s').value;
    st.me = sv === '' ? null : { s: Number(sv), d: Number($('dy-me-d').value) };
    bdays(); meNote(); save(); draw();
  };
  ['dy-me-s', 'dy-me-d'].forEach((id) => $(id).addEventListener('change', setMe));
  meNote();
  draw();
}
