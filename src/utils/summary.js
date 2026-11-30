import { db } from '../db/database';
import { dayKey } from './dateUtils';
import { mondayOf } from './stats';
import { shiftDay } from './nutritionStats';
import { getWeights } from './weightLog';

// Séances de la semaine en cours (depuis lundi) ayant au moins une série de travail
export async function weekSessions(profileId) {
  const start = mondayOf().getTime();
  const sessions = await db.sessions.where('profileId').equals(profileId).filter((s) => s.date >= start).toArray();
  const out = [];
  for (const s of sessions) {
    const sets = (await db.sets.where('sessionId').equals(s.id).toArray()).filter((x) => !x.warmup);
    if (sets.length) out.push({ ...s, sets });
  }
  return out;
}

export async function weekSummary(profileId) {
  const startKey = dayKey(mondayOf());
  const sessions = await weekSessions(profileId);
  const allSets = sessions.flatMap((s) => s.sets);
  const volume = allSets.reduce((a, s) => a + s.weight * s.reps, 0);

  const meals = await db.meals.where('profileId').equals(profileId).filter((m) => m.date >= startKey).toArray();
  const byDay = {};
  for (const m of meals) {
    const t = byDay[m.date] || { kcal: 0, p: 0 };
    t.kcal += m.kcal;
    t.p += m.p;
    byDay[m.date] = t;
  }
  const days = Object.values(byDay);
  const avgKcal = days.length ? days.reduce((a, d) => a + d.kcal, 0) / days.length : null;
  const avgProt = days.length ? days.reduce((a, d) => a + d.p, 0) / days.length : null;

  const recs = await db.recoveries.where('profileId').equals(profileId).filter((r) => r.date >= startKey && r.sleepHours).toArray();
  const avgSleep = recs.length ? recs.reduce((a, r) => a + r.sleepHours, 0) / recs.length : null;

  const weights = getWeights();
  const inWeek = weights.filter((w) => w.date >= startKey);
  const before = weights.filter((w) => w.date < startKey);
  let weightChange = null;
  if (inWeek.length) {
    const last = inWeek[inWeek.length - 1].kg;
    const ref = before.length ? before[before.length - 1].kg : inWeek.length > 1 ? inWeek[0].kg : null;
    if (ref !== null) weightChange = Math.round((last - ref) * 100) / 100;
  }

  return {
    sessions: sessions.length,
    workSets: allSets.length,
    volume: Math.round(volume),
    avgKcal,
    avgProt,
    mealDays: days.length,
    avgSleep,
    weightChange
  };
}

// Jours d'activité : séances (avec détail) et jours avec repas
export async function activityDays(profileId) {
  const sessions = await db.sessions.where('profileId').equals(profileId).toArray();
  const training = {};
  for (const s of sessions) {
    const sets = (await db.sets.where('sessionId').equals(s.id).toArray()).filter((x) => !x.warmup);
    if (!sets.length) continue;
    const k = dayKey(new Date(s.date));
    (training[k] = training[k] || []).push({ id: s.id, date: s.date, label: s.label || 'Séance libre', count: sets.length });
  }
  const meals = await db.meals.where('profileId').equals(profileId).toArray();
  const mealDays = {};
  for (const m of meals) mealDays[m.date] = true;
  return { training, mealDays };
}

export function computeStreaks(data) {
  const set = new Set([...Object.keys(data.training), ...Object.keys(data.mealDays)]);
  const sorted = [...set].sort();

  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    run = prev && shiftDay(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }

  // Série en cours : si rien aujourd'hui, on part d'hier (la série n'est pas encore rompue)
  let cursor = set.has(dayKey()) ? dayKey() : shiftDay(dayKey(), -1);
  let current = 0;
  while (set.has(cursor)) {
    current++;
    cursor = shiftDay(cursor, -1);
  }
  return { current, best };
}

export async function progressStats(profileId) {
  const data = await activityDays(profileId);
  const { current, best } = computeStreaks(data);
  const totalSessions = Object.values(data.training).reduce((a, l) => a + l.length, 0);
  const photos = await db.photos.where('profileId').equals(profileId).count();
  const weighIns = getWeights().length;

  const badges = [
    { id: 's1', label: 'Première séance', earned: totalSessions >= 1 },
    { id: 's10', label: '10 séances', earned: totalSessions >= 10 },
    { id: 's50', label: '50 séances', earned: totalSessions >= 50 },
    { id: 'st7', label: 'Série de 7 jours', earned: best >= 7 },
    { id: 'st30', label: 'Série de 30 jours', earned: best >= 30 },
    { id: 'w10', label: '10 pesées', earned: weighIns >= 10 },
    { id: 'ph', label: 'Première photo', earned: photos >= 1 }
  ];
  return { current, best, totalSessions, badges };
}
