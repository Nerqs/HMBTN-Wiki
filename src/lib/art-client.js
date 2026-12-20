// Troca os emojis pelas imagens do jogo, se a pessoa já importou o disco.
import { artGet, hasArt } from './store.js';

const urls = new Map();
async function url(key) {
  if (!urls.has(key)) {
    urls.set(key, artGet(key).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null));
  }
  return urls.get(key);
}

export async function paintArt(root = document) {
  if (!hasArt()) return;
  document.documentElement.classList.add('has-art');
  url('ground').then((u) => u && document.documentElement.style.setProperty('--ground', `url(${u})`));
  for (const el of root.querySelectorAll('[data-art]:not([data-painted])')) {
    el.dataset.painted = '1';
    url(el.dataset.art).then((u) => {
      if (!u) return;
      const img = document.createElement('img');
      img.src = u;
      img.alt = '';
      img.className = el.dataset.art.startsWith('face:') ? 'art-face' : el.dataset.art.startsWith('map:') ? 'art-map' : 'art-item';
      el.replaceChildren(img);
    });
  }
}
paintArt();
