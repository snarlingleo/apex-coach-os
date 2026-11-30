import { buildBackup } from './backupManager';

const DB = 'apex-handles';
const STORE = 'h';
const KEY = 'backup';

function open() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function getHandle() {
  const d = await open();
  return new Promise((resolve, reject) => {
    const q = d.transaction(STORE).objectStore(STORE).get(KEY);
    q.onsuccess = () => resolve(q.result || null);
    q.onerror = () => reject(q.error);
  });
}

async function setHandle(h) {
  const d = await open();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, 'readwrite');
    t.objectStore(STORE).put(h, KEY);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export const autoSupported = () => typeof window !== 'undefined' && 'showSaveFilePicker' in window;

export async function chooseFile() {
  const h = await window.showSaveFilePicker({
    suggestedName: 'apex-backup-auto.json',
    types: [{ description: 'Sauvegarde JSON', accept: { 'application/json': ['.json'] } }]
  });
  await setHandle(h);
}

// interactive = true : peut redemander l'autorisation (nécessite un clic)
export async function writeBackup(interactive = false) {
  const h = await getHandle();
  if (!h) return { ok: false, reason: 'none' };
  let perm = await h.queryPermission({ mode: 'readwrite' });
  if (perm !== 'granted') {
    if (!interactive) return { ok: false, reason: 'permission' };
    perm = await h.requestPermission({ mode: 'readwrite' });
    if (perm !== 'granted') return { ok: false, reason: 'permission' };
  }
  const data = await buildBackup();
  const w = await h.createWritable();
  await w.write(JSON.stringify(data));
  await w.close();
  localStorage.setItem('lastAutoBackup', String(Date.now()));
  localStorage.setItem('lastExport', String(Date.now()));
  return { ok: true };
}

// Écriture silencieuse toutes les 10 minutes et quand l'application passe en arrière-plan
export function startAutoBackup() {
  const run = () => {
    if (localStorage.getItem('autoBackup') === '1') writeBackup(false).catch(() => {});
  };
  const t = setInterval(run, 10 * 60 * 1000);
  const v = () => document.visibilityState === 'hidden' && run();
  document.addEventListener('visibilitychange', v);
  return () => {
    clearInterval(t);
    document.removeEventListener('visibilitychange', v);
  };
}
