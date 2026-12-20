// Troca os emojis pelas imagens do jogo, se a pessoa já importou o disco.
import { artGet, hasArt, hasShots } from './store.js';

const urls = new Map();
export const forget = (key) => urls.delete(key);
async function url(key) {
  if (!urls.has(key)) {
    urls.set(key, artGet(key).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null));
  }
  return urls.get(key);
}

export async function paintArt(root = document) {
  if (!hasArt() && !hasShots()) return;
  if (hasArt()) document.documentElement.classList.add('has-art');
  if (hasShots()) document.documentElement.classList.add('has-shots');
  if (hasArt()) url('ground').then((u) => u && document.documentElement.style.setProperty('--ground', `url(${u})`));
  for (const el of root.querySelectorAll('[data-art]:not([data-painted])')) {
    el.dataset.painted = '1';
    url(el.dataset.art).then((u) => {
      if (!u) return;
      const img = document.createElement('img');
      img.src = u;
      img.alt = '';
      const k = el.dataset.art;
      img.className = k.startsWith('face:') ? 'art-face' : k.startsWith('map:') ? 'art-map' : k.startsWith('shot:') ? 'art-shot' : 'art-item';
      el.replaceChildren(img);
      el.closest('.shot')?.classList.add('shot-on');
    });
  }
}
paintArt();
