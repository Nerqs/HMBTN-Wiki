import MiniSearch from 'minisearch';
import { paintArt } from './art-client.js';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

const root = document.documentElement;
const lang = root.dataset.lang;
const base = root.dataset.base;
const strings = JSON.parse(document.getElementById('i18n-search').textContent);
const input = document.getElementById('q');
const box = document.getElementById('results');

// Troca de idioma: vai para a mesma página no outro idioma e lembra a escolha.
const sel = document.getElementById('lang-select');
sel?.addEventListener('change', () => {
  const opt = sel.selectedOptions[0];
  localStorage.setItem('lang', opt.value);
  location.href = opt.dataset.href + location.hash;
});
localStorage.setItem('lang', lang);

let mini = null;
async function load() {
  if (mini) return mini;
  const docs = await fetch(`${base}${lang}/search.json`).then((r) => r.json());
  mini = new MiniSearch({
    fields: ['title', 'sub', 'text'],
    storeFields: ['title', 'sub', 'href', 'type', 'art'],
    processTerm: (term) => term.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
    searchOptions: { boost: { title: 3, sub: 1.5 }, prefix: true, fuzzy: (term) => (term.length > 4 ? 0.2 : false), combineWith: 'AND' },
  });
  mini.addAll(docs);
  return mini;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function render(results, q) {
  box.replaceChildren();
  if (!q) { box.hidden = true; return; }
  if (!results.length) {
    box.append(el('p', 'none', strings.none), el('p', 'hint', strings.hint));
  }
  for (const r of results.slice(0, 12)) {
    const a = el('a', 'hit');
    a.href = r.href;
    let tag = el('span', `tag t-${r.type}`, strings.types[r.type] || r.type);
    if (r.art && document.documentElement.classList.contains('has-art')) {
      tag = el('span', 'art art-m');
      tag.dataset.art = r.art;
      tag.title = strings.types[r.type] || r.type;
    }
    a.append(tag, el('strong', null, r.title), el('small', null, r.sub));
    box.append(a);
  }
  box.hidden = false;
  paintArt(box);
}

let timer;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const q = input.value.trim();
    if (!q) return render([], '');
    const m = await load();
    let res = m.search(q);
    if (!res.length) res = m.search(q, { combineWith: 'OR' });
    render(res, q);
  }, 80);
});
input.addEventListener('focus', () => { load(); if (input.value.trim()) box.hidden = false; });
input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { input.value = ''; render([], ''); input.blur(); }
  if (e.key === 'Enter') { const first = box.querySelector('a'); if (first) location.href = first.href; }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.hidden = true; });
// tocar num resultado fecha a busca (resultados na própria página, como as Power Berries, só mudam o #)
function closeSearch() { input.value = ''; render([], ''); input.blur(); }
box.addEventListener('click', (e) => { if (e.target.closest('a')) closeSearch(); });
window.addEventListener('hashchange', closeSearch);
window.addEventListener('pageshow', (e) => { if (e.persisted) closeSearch(); });

// Atalho "/" para focar a busca no PC.
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
});

// Modo offline (PWA).
// (no app Android não: lá os arquivos já estão no aparelho)
if (import.meta.env.PUBLIC_APP !== '1' && ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker?.register(`${base}sw.js`, { scope: base }).catch(() => {});
}

// Botão "voltar" das páginas: volta pelo histórico quando se veio de dentro da wiki.
for (const a of document.querySelectorAll('.back-btn')) {
  a.addEventListener('click', (e) => {
    if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
  });
}

// App Android: o voltar do celular volta uma página (e fecha a busca primeiro); na primeira página, sai.
if (Capacitor.isNativePlatform()) {
  App.addListener('backButton', ({ canGoBack }) => {
    if (!box.hidden || input.value) return closeSearch();
    if (canGoBack) history.back(); else App.exitApp();
  });
}
