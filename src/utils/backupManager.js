import { db } from '../db/database';

const TABLES = ['profiles', 'exercises', 'sessions', 'sets', 'foods', 'meals', 'recoveries'];

export async function exportAll() {
  const data = { app: 'apex-coach-os', version: 1, exportedAt: Date.now() };
  for (const t of TABLES) data[t] = await db[t].toArray();
  data.activeProfileId = localStorage.getItem('activeProfileId');
  data.prices = localStorage.getItem('prices');
  data.weightLog = localStorage.getItem('weightLog');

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
  if (data.activeProfileId) localStorage.setItem('activeProfileId', data.activeProfileId);
  if (data.prices) localStorage.setItem('prices', data.prices);
  if (data.weightLog) localStorage.setItem('weightLog', data.weightLog);
}

export function daysSinceExport() {
  const t = Number(localStorage.getItem('lastExport') || 0);
  return t ? Math.floor((Date.now() - t) / 86400000) : null;
}
