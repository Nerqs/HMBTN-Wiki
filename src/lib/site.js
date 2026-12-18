import people from '../data/people.json';
import festivals from '../data/festivals.json';
import crops from '../data/crops.json';
import berries from '../data/berries.json';
import fish from '../data/fish.json';
import places from '../data/places.json';
import items from '../data/items.json';
import { t, SEASON_NAME, LANGS } from '../i18n/ui.js';

export { people, festivals, crops, berries, fish, places, items };

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Monta um link respeitando o "base" do site (GitHub Pages). */
export function url(path = '') {
  return BASE + String(path).replace(/^\//, '');
}

/** Link para uma página num idioma. */
export function L(lang, path = '') {
  const p = String(path).replace(/^\//, '');
  return url(`${lang}/${p}${p && !p.endsWith('/') ? '/' : ''}`);
}

export const loc = (obj, lang) => (obj ? obj[lang] ?? obj.pt ?? '' : '');
export const placeName = (id, lang) => loc(places[id], lang) || id;
export const itemName = (id, lang) => loc(items[id], lang) || id;
export const seasonName = (s, lang) => SEASON_NAME[lang][s] || s;
export const personById = (id) => people.find((p) => p.id === id);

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
    const gifts = p.gifts ? Object.values(p.gifts).flat().map((g) => itemName(g, lang)).join(' ') : '';
    add({
      type: 'person',
      title: p.name,
      sub: `${loc(p.role, lang)} · ${ui.birthday}: ${dateLabel(p.birthday.season, p.birthday.day, lang)}`,
      text: `${p.places.map((x) => placeName(x, lang)).join(' ')} ${gifts} ${seasonName(p.birthday.season, lang)}`,
      href: L(lang, `pessoas/${p.id}`),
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
      href: L(lang, 'plantacoes') + `#${c.id}`,
    });
  }
  for (const b of berries) {
    add({
      type: 'berry',
      title: `Power Berry: ${loc(b.name, lang)}`,
      sub: placeName(b.place, lang),
      text: loc(b.how, lang),
      href: L(lang, 'power-berries') + `#${b.id}`,
    });
  }
  for (const f of fish.legendary) {
    add({
      type: 'fish',
      title: `${loc(f.name, lang)} (${ui.legendaryFish.toLowerCase()})`,
      sub: placeName(f.place, lang),
      text: loc(f.how, lang),
      href: L(lang, 'pesca') + `#${f.id}`,
    });
  }
  return docs;
}
