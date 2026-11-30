import { db } from '../db/database';
import { dayKey } from './dateUtils';

export const CATEGORIES = [
  { id: 'breakfast', label: 'Petit-déjeuner' },
  { id: 'lunch', label: 'Déjeuner' },
  { id: 'dinner', label: 'Dîner' },
  { id: 'snack', label: 'Collation' }
];

// Catégorie proposée selon l'heure
export function defaultCategory() {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 18) return 'snack';
  return 'dinner';
}

export function shiftDay(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

export function labelDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

// Moyennes des 7 derniers jours (jours sans repas exclus)
export async function weekAverages(profileId) {
  const keys = [];
  for (let i = 0; i < 7; i++) keys.push(shiftDay(dayKey(), -i));
  const meals = await db.meals.where('profileId').equals(profileId).filter((m) => keys.includes(m.date)).toArray();
  const byDay = {};
  for (const m of meals) {
    const t = byDay[m.date] || { kcal: 0, p: 0, c: 0, f: 0 };
    t.kcal += m.kcal; t.p += m.p; t.c += m.c; t.f += m.f;
    byDay[m.date] = t;
  }
  const days = Object.values(byDay);
  if (!days.length) return null;
  const avg = (k) => days.reduce((a, d) => a + d[k], 0) / days.length;
  return { days: days.length, kcal: avg('kcal'), p: avg('p'), c: avg('c'), f: avg('f') };
}
