import { db } from '../db/database';

const TABLES = [
  'profiles', 'exercises', 'sessions', 'sets', 'foods', 'meals', 'recoveries',
  'measures', 'water', 'templates', 'plans', 'photos'
];

const EXCLUDED = new Set([
  'lastExport', 'lastAutoBackup', 'autoBackup',
  'pinHash', 'pinSalt', 'pinFails', 'pinLockUntil', 'activeSessionId'
]);

export async function buildBackup() {
  const data = { app: 'apex-coach-os', version: 2, exportedAt: Date.now() };
  for (const t of TABLES) data[t] = await db[t].toArray();

  const ls = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!EXCLUDED.has(k)) ls[k] = localStorage.getItem(k);
  }
  data.localStorage = ls;
  return data;
}

export async function exportAll() {
  const data = await buildBackup();
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `apex-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  localStorage.setItem('lastExport', String(Date.now()));
}

export async function importAll(file) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'apex-coach-os') throw new Error('Fichier de sauvegarde invalide.');

  await db.transaction('rw', TABLES.map((t) => db[t]), async () => {
    for (const t of TABLES) {
      await db[t].clear();
      if (data[t]?.length) await db[t].bulkAdd(data[t]);
    }
  });

  // Compatibilité avec les anciennes sauvegardes (version 1)
  const ls = data.localStorage || {};
  if (data.activeProfileId) ls.activeProfileId = data.activeProfileId;
  if (data.prices) ls.prices = data.prices;
  if (data.weightLog) ls.weightLog = data.weightLog;
  for (const [k, v] of Object.entries(ls)) {
    if (v !== null && v !== undefined && !EXCLUDED.has(k)) localStorage.setItem(k, v);
  }
  localStorage.removeItem('activeSessionId');
}

export function daysSinceExport() {
  const t = Number(localStorage.getItem('lastExport') || 0);
  return t ? Math.floor((Date.now() - t) / 86400000) : null;
}
