import { db } from '../db/database';
import { dayKey } from './dateUtils';
import { est1RM, isBodyweight, detectPlateau } from './progression';

export function mondayOf(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

// Nombre de séries de travail par muscle depuis lundi
export async function weeklyVolume(profileId) {
  const start = mondayOf().getTime();
  const sessions = await db.sessions.where('profileId').equals(profileId).filter((s) => s.date >= start).toArray();
  const ids = new Set(sessions.map((s) => s.id));
  const exs = await db.exercises.toArray();
  const muscleOf = new Map(exs.map((e) => [e.id, e.muscle || 'Autre']));
  const sets = await db.sets.filter((s) => ids.has(s.sessionId) && !s.warmup).toArray();
  const out = {};
  for (const s of sets) {
    const m = muscleOf.get(s.exerciseId) || 'Autre';
    out[m] = (out[m] || 0) + 1;
  }
  return out;
}

// Records et plateau par exercice
export async function exerciseStats(profileId) {
  const sessions = await db.sessions.where('profileId').equals(profileId).toArray();
  const ids = new Set(sessions.map((s) => s.id));
  const exs = await db.exercises.toArray();
  const sets = (await db.sets.toArray()).filter((s) => ids.has(s.sessionId) && !s.warmup);
  const out = [];
  for (const ex of exs) {
    const mine = sets.filter((s) => s.exerciseId === ex.id);
    if (!mine.length) continue;
    const bw = isBodyweight(ex);
    const byDay = {};
    for (const s of mine) {
      const d = dayKey(new Date(s.date));
      const m = bw ? s.reps : est1RM(s.weight, s.reps);
      byDay[d] = Math.max(byDay[d] || 0, m);
    }
    const series = Object.entries(byDay).sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v);
    out.push({
      ex,
      bw,
      bestWeight: Math.max(...mine.map((s) => s.weight)),
      bestReps: Math.max(...mine.map((s) => s.reps)),
      best1RM: Math.max(...series),
      days: series.length,
      plateau: detectPlateau(series)
    });
  }
  return out.sort((a, b) => a.ex.name.localeCompare(b.ex.name));
}
