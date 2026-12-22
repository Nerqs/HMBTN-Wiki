// Depois do build, lista todos os arquivos gerados e cria o service worker
// que guarda tudo no aparelho para funcionar offline.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name !== 'sw.js') files.push(p);
  }
})(dist);

const hash = createHash('sha1');
const urls = files.map((f) => {
  hash.update(readFileSync(f));
  const rel = relative(dist, f).split('\\').join('/');
  return rel.endsWith('index.html') ? rel.slice(0, -'index.html'.length) : rel;
});
const version = hash.digest('hex').slice(0, 10);

const sw = `// Gerado por scripts/gen-sw.mjs
const CACHE = 'btn-wiki-${version}';
const FILES = ${JSON.stringify(urls)};
const BASE = new URL('./', self.location).pathname;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => BASE + f))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match(BASE)))
  );
});
`;
writeFileSync(join(dist, 'sw.js'), sw);
console.log(`service worker: ${urls.length} arquivos, versão ${version}`);
