import { db } from '../db/database';
import { toCsv } from './csvCore';
import { getWeights } from './weightLog';
import { dayKey } from './dateUtils';
import { CATEGORIES } from './nutritionStats';

function download(name, text) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}-${dayKey()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const r1 = (x) => Math.round(x * 10) / 10;

export async function exportSetsCsv(profileId) {
  const sessions = await db.sessions.where('profileId').equals(profileId).toArray();
  const exs = await db.exercises.toArray();
  const nameOf = new Map(exs.map((e) => [e.id, e.name]));
  const rows = [];
  for (const s of sessions.sort((a, b) => a.date - b.date)) {
    const sets = (await db.sets.where('sessionId').equals(s.id).toArray()).sort((a, b) => a.date - b.date);
    for (const x of sets) {
      rows.push([
        dayKey(new Date(s.date)),
        s.label || 'Séance libre',
        nameOf.get(x.exerciseId) || '?',
        x.weight,
        x.reps,
        x.rpe ?? '',
        x.warmup ? 'oui' : 'non',
        x.note || '',
        s.note || ''
      ]);
    }
  }
  download('apex-series', toCsv(
    ['Date', 'Séance', 'Exercice', 'Charge (kg)', 'Répétitions', 'RPE', 'Échauffement', 'Note série', 'Note séance'],
    rows
  ));
  return rows.length;
}

export async function exportMealsCsv(profileId) {
  const meals = await db.meals.where('profileId').equals(profileId).toArray();
  const label = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
  const rows = meals
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => [m.date, label[m.category] || 'Collation', m.name, r1(m.kcal), r1(m.p), r1(m.c), r1(m.f)]);
  download('apex-repas', toCsv(['Date', 'Repas', 'Aliment', 'kcal', 'Protéines (g)', 'Glucides (g)', 'Lipides (g)'], rows));
  return rows.length;
}

export function exportWeightsCsv() {
  const rows = getWeights().map((w) => [w.date, w.kg]);
  download('apex-poids', toCsv(['Date', 'Poids (kg)'], rows));
  return rows.length;
}

export async function exportMeasuresCsv(profileId) {
  const list = await db.measures.where('profileId').equals(profileId).toArray();
  const rows = list
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => [m.date, m.waist ?? '', m.chest ?? '', m.arm ?? '', m.thigh ?? '']);
  download('apex-mensurations', toCsv(['Date', 'Taille (cm)', 'Poitrine (cm)', 'Bras (cm)', 'Cuisse (cm)'], rows));
  return rows.length;
}
