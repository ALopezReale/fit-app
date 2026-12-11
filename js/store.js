// Forja — guardado local (IndexedDB, con respaldo en localStorage). Nada sale del teléfono.
const DB = 'forja', ST = 'kv', KEY = 'state';
let dbp = null;

function openDb() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (!('indexedDB' in self)) return rej(new Error('sin IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}

export const blank = () => ({
  v: 1,
  profile: { name: '', weight: '', height: '', goal: 'volumen', weekly: 3, rest: 90, sound: true, vibrate: true, theme: 'dark', accent: 'naranja', quotes: true, bibleVer: 'RVC', readSize: 21 },
  routines: [],
  sessions: [],
  weights: [],
  customEx: [],
  ach: {},
  reflections: [],
  bibleNext: 0,
  reflDraft: null,
  bonusXp: 0,
  active: null,
  created: Date.now(),
});

export async function load() {
  let s = null;
  try {
    const db = await openDb();
    s = await new Promise((res, rej) => {
      const q = db.transaction(ST).objectStore(ST).get(KEY);
      q.onsuccess = () => res(q.result || null);
      q.onerror = () => rej(q.error);
    });
  } catch (e) { /* sigue con localStorage */ }
  if (!s) { try { s = JSON.parse(localStorage.getItem('forja_state') || 'null'); } catch (e) { s = null; } }
  const b = blank();
  if (!s) return b;
  return { ...b, ...s, profile: { ...b.profile, ...(s.profile || {}) } };
}

let timer = 0, pending = null;
export function save(state, now = false) {
  pending = state;
  clearTimeout(timer);
  if (now) return flush();
  timer = setTimeout(flush, 250);
}

export async function flush() {
  if (!pending) return;
  const data = JSON.parse(JSON.stringify(pending));
  pending = null;
  try {
    const db = await openDb();
    await new Promise((res, rej) => {
      const tx = db.transaction(ST, 'readwrite');
      tx.objectStore(ST).put(data, KEY);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
    try { localStorage.removeItem('forja_state'); } catch (e) {}
  } catch (e) {
    try { localStorage.setItem('forja_state', JSON.stringify(data)); } catch (e2) {}
  }
}

// Pide al navegador que no borre los datos si falta espacio
export async function persist() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) {}
  return false;
}
