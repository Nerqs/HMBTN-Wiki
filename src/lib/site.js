import people from '../data/people.json';
import festivals from '../data/festivals.json';
import crops from '../data/crops.json';
import berries from '../data/berries.json';
import fish from '../data/fish.json';
import places from '../data/places.json';
import items from '../data/items.json';
import catalog from '../data/catalog.json';
import recipes from '../data/recipes.json';
import { t, SEASON_NAME, LANGS } from '../i18n/ui.js';
import { TOOLS, MINES, FARM } from '../data/guides.js';
import { ANIMALS } from '../data/animals.js';
import { MUSIC_TEXT, SONG_NAMES, songName } from '../data/music.js';
import { MYTHS, TIPS, TIPS_TEXT } from '../data/tips.js';
import { EVENTS, EVENTS_TEXT } from '../data/events.js';
import { SAVE } from '../i18n/save.js';

export { people, festivals, crops, berries, fish, places, items, catalog, recipes };

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Monta um link respeitando o "base" do site (GitHub Pages). */
export function url(path = '') {
  return BASE + String(path).replace(/^\//, '');
}

/** No app Android (Capacitor) toda pasta sem arquivo vira o index.html da raiz: lá os links apontam para o arquivo. */
export const APP = import.meta.env.PUBLIC_APP === '1';
const PAGE = APP ? 'index.html' : '';

/** Link para uma página num idioma. */
export function L(lang, path = '') {
  const p = String(path).replace(/^\//, '');
  return url(`${lang}/${p}${p && !p.endsWith('/') ? '/' : ''}${PAGE}`);
}

export const loc = (obj, lang) => (obj ? obj[lang] ?? obj.pt ?? '' : '');
export const placeName = (id, lang) => loc(places[id], lang) || id;
export const itemName = (id, lang) => loc(items[id], lang) || id;
export const seasonName = (s, lang) => SEASON_NAME[lang][s] || s;
export const personById = (id) => people.find((p) => p.id === id);
export const itemArt = (id) => (items[id]?.game ? `item:${items[id].game}` : null);

// ---- catálogo do jogo (número do item -> nomes, preços, gostos) ----
const catMap = new Map(catalog.map((c) => [c.id, c]));
const esByGame = Object.fromEntries(Object.values(items).filter((i) => i.game && i.es).map((i) => [i.game, i.es]));
export const cat = (id) => catMap.get(Number(id));
export function catName(id, lang) {
  const c = cat(id);
  if (!c) return `#${id}`;
  if (lang === 'pt') return c.pt;
  if (lang === 'es') return esByGame[c.id] || c.en;
  return c.en;
}
export const catArt = (id) => (id >= 319 && id <= 321 ? `shot:maker${id}` : `item:${id}`);
export const TASTE_GROUP = { 0: 'loved', 1: 'liked', 3: 'disliked', 4: 'hated' };
/** gostos de uma pessoa segundo a tabela do jogo: { loved: [ids], liked, disliked, hated } */
export function tastesFor(personId) {
  const g = { loved: [], liked: [], disliked: [], hated: [] };
  for (const c of catalog) {
    const t = c.tastes[personId];
    if (t in TASTE_GROUP) g[TASTE_GROUP[t]].push(c.id);
  }
  return g;
}
/** quem adora, gosta... de um item */
export function whoLikes(id) {
  const c = cat(id), g = { loved: [], liked: [], disliked: [], hated: [] };
  if (!c) return g;
  for (const p of people) {
    const t = c.tastes[p.id];
    if (t in TASTE_GROUP) g[TASTE_GROUP[t]].push(p.id);
  }
  return g;
}
export const recipeFor = (id) => recipes.find((r) => r.dish === Number(id));
export const usedIn = (id) => recipes.filter((r) => r.ing.includes(Number(id))).map((r) => r.dish);
export const cropByGame = (id) => crops.find((c) => c.game === Number(id) || c.seedGame === Number(id));
export const faceArt = (id) => `face:${id}`;
/** os retratos e itens que a tela de importar deve extrair */
export function artWanted() {
  const faces = Object.fromEntries([...people.map((p) => [p.id, p.face]), ...FARM.sprites.map((s) => [s.id, s.face])]);
  const ids = [...new Set([...Object.values(items).map((i) => i.game).filter(Boolean), ...catalog.map((c) => c.id)])];
  return { faces, items: ids };
}

export function dateLabel(season, day, lang) {
  if (lang === 'en') return `${seasonName(season, lang)} ${day}`;
  return `${day} de ${seasonName(season, lang).toLowerCase()}`;
}

export function langPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

/** Documentos da busca geral de um idioma. */
export function searchDocs(lang) {
  const ui = t(lang);
  const docs = [];
  const add = (d) => docs.push({ ...d, id: docs.length });

  for (const p of people) {
    const gifts = tastesFor(p.id).loved.map((g) => catName(g, lang)).join(' ');
    add({
      type: 'person',
      title: p.name,
      sub: `${loc(p.role, lang)} · ${ui.birthday}: ${dateLabel(p.birthday.season, p.birthday.day, lang)}`,
      text: `${p.places.map((x) => placeName(x, lang)).join(' ')} ${gifts} ${seasonName(p.birthday.season, lang)}`,
      href: L(lang, `pessoas/${p.id}`),
      art: faceArt(p.id),
    });
  }
  for (const f of festivals) {
    add({
      type: 'festival',
      title: loc(f.name, lang),
      sub: `${dateLabel(f.season, f.day, lang)} · ${placeName(f.place, lang)}`,
      text: loc(f.desc, lang),
      href: L(lang, 'calendario') + `#${f.id}`,
    });
  }
  for (const c of crops) {
    const seasons = c.season.map((s) => (s === 'hothouse' ? ui.hothouse : seasonName(s, lang))).join(' ');
    add({
      type: 'crop',
      title: itemName(c.id, lang),
      sub: `${seasons} · ${ui.seed} ${c.seed}G${c.price ? ` · ${ui.sellPrice} ${c.price}G` : ''}`,
      text: `${loc(c.note, lang)} ${placeName(c.shop, lang)}`,
      href: L(lang, `itens/${c.game}`),
      art: itemArt(c.id),
    });
  }
  const ui2 = t(lang);
  for (const c of catalog) {
    if (c.cat === 'crop') continue; // as plantações já têm a própria entrada
    add({
      type: 'item',
      title: catName(c.id, lang),
      sub: [ui2.cats[c.cat], c.sell ? `${ui2.sellPrice} ${c.sell}G` : '', c.buy ? `${ui2.buyPrice} ${c.buy}G` : ''].filter(Boolean).join(' · '),
      text: lang === 'pt' ? c.en : c.pt,
      href: L(lang, `itens/${c.id}`),
      art: catArt(c.id),
    });
  }
  for (const b of berries) {
    add({
      type: 'berry',
      title: `${b.mystic ? 'Mystic Berry' : 'Power Berry'}: ${loc(b.name, lang)}`,
      sub: placeName(b.place, lang),
      text: `${b.mystic ? 'berry mística, baya mística. ' : ''}${loc(b.how, lang)}`,
      href: L(lang, 'power-berries') + `#${b.id}`,
      art: itemArt('power_berry'),
    });
  }
  for (const f of fish.legendary) {
    add({
      type: 'fish',
      title: `${loc(f.name, lang)} (${ui.legendaryFish.toLowerCase()})`,
      sub: placeName(f.place, lang),
      text: loc(f.how, lang),
      href: L(lang, 'pesca') + `#${f.id}`,
      art: itemArt(f.item),
    });
  }
  const tt = TOOLS.text[lang], mt = MINES.text[lang];
  add({ type: 'page', title: tt.title, sub: tt.intro, text: `${tt.how.join(' ')} ${tt.use} Saibara`, href: L(lang, 'ferramentas') });
  for (const m of MINES.list) add({ type: 'page', title: mt[m.id].name, sub: mt[m.id].where, text: `${mt[m.id].note} ${mt.how.join(' ')}`, href: L(lang, 'mina') + `#${m.id}` });
  const ft = FARM.text[lang];
  for (const b of FARM.builds) add({ type: 'page', title: ft.builds[b.id][0], sub: `Gotz · ${b.cost}G + ${b.wood} ${ft.wood}`, text: ft.builds[b.id][1], href: L(lang, 'fazenda') + '#ampliacoes' });
  add({ type: 'page', title: ft.animalsTitle, sub: ft.animals[0], text: ft.animals.join(' '), href: L(lang, 'fazenda') + '#animais' });
  const ax = ANIMALS[lang];
  add({ type: 'page', title: ax.title, sub: ax.nav, text: `${ax.intro} ${ax.quick.join(' ')}`, href: L(lang, 'animais') });
  for (const s of ax.sections) {
    const rows = s.table ? s.table.rows.flat().join(' ') : '';
    add({ type: 'page', title: s.title, sub: ax.title, text: [...(s.p || []), ...(s.list || []), rows, s.note || ''].join(' '), href: L(lang, 'animais') + `#${s.id}` });
  }
  for (const x of FARM.sprites) add({ type: 'person', title: `${x.name} (Harvest Sprite)`, sub: `${ui.birthday}: ${dateLabel(x.s, x.d, lang)}`, text: ft.sprites.join(' '), href: L(lang, 'fazenda') + '#sprites', art: `face:${x.id}` });
  const tx = TIPS_TEXT[lang];
  for (const m of [...MYTHS, ...TIPS]) {
    add({ type: 'page', title: m[lang][0], sub: `${tx.title} · ${tx.v[m.verdict]}`, text: m[lang][1], href: L(lang, 'dicas') + `#${m.id}` });
  }
  const ex = EVENTS_TEXT[lang];
  for (const e of EVENTS) {
    const [title, when, what, need] = e[lang];
    add({ type: 'event', title, sub: [e.who.map((p) => personById(p).name).join(', '), when, e.year ? `${ex.year} ${e.year}` : ''].filter(Boolean).join(' · '), text: `${placeName(e.place, lang)} ${what} ${need || ''}`, href: L(lang, 'eventos') + `#${e.id}` });
  }
  add({ type: 'page', title: MUSIC_TEXT[lang].title, sub: MUSIC_TEXT[lang].nav, text: Object.keys(SONG_NAMES).map((n) => songName(n, lang)).join(', '), href: L(lang, 'musicas') });
  add({ type: 'page', title: SAVE[lang].title, sub: SAVE[lang].nav, text: SAVE[lang].intro, href: L(lang, 'save') });
  return docs;
}
