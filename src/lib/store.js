// Guarda as imagens do jogo no aparelho (IndexedDB).
const DB = 'btn-wiki', STORE = 'art';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => res(out && 'result' in out ? out.result : undefined);
    t.onerror = () => rej(t.error);
  });
}
export const artPutAll = (obj) => tx('readwrite', (s) => { for (const [k, v] of Object.entries(obj)) s.put(v, k); });
export const artGet = (key) => tx('readonly', (s) => s.get(key));
export const artDel = (key) => tx('readwrite', (s) => s.delete(key));
/** apaga as imagens do disco; as capturas da pessoa (shot:) ficam, a não ser que all */
export async function artClear(all = false) {
  const keys = await tx('readonly', (s) => s.getAllKeys());
  await tx('readwrite', (s) => { for (const k of keys) if (all || !String(k).startsWith('shot:')) s.delete(k); });
}
export const hasArt = () => localStorage.getItem('art') === '1';
export const hasShots = () => localStorage.getItem('shots') === '1';
