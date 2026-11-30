import { db } from '../db/database';
import { dayKey } from './dateUtils';

const KCAL_PER_KG = 7700;

// Compare la tendance réelle du poids à celle attendue pour l'objectif
export function calorieAdvice(delta, trendPerWeek) {
  if (trendPerWeek === null) return null;
  const expected = ((delta || 0) * 7) / KCAL_PER_KG;
  const gap = trendPerWeek - expected;
  let adj = Math.round((-gap * KCAL_PER_KG) / 7 / 50) * 50;
  adj = Math.max(-300, Math.min(300, adj));
  return { expected, trend: trendPerWeek, adj };
}

// Volume moyen des séances selon la nuit précédente (Zepp) : 7 h ou plus, ou moins
export async function sleepPerformance(profileId) {
  const recs = await db.recoveries.where('profileId').equals(profileId).toArray();
  const sleepBy = {};
  for (const r of recs) if (r.sleepHours) sleepBy[r.date] = r.sleepHours;

  const sessions = await db.sessions.where('profileId').equals(profileId).toArray();
  const good = [];
  const low = [];
  for (const s of sessions) {
    const h = sleepBy[dayKey(new Date(s.date))];
    if (!h) continue;
    const sets = (await db.sets.where('sessionId').equals(s.id).toArray()).filter((x) => !x.warmup);
    if (!sets.length) continue;
    const vol = sets.reduce((a, x) => a + x.weight * x.reps, 0);
    (h >= 7 ? good : low).push(vol);
  }
  const avg = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0);
  if (good.length < 2 || low.length < 2) return null;
  return { good: { n: good.length, avg: avg(good) }, low: { n: low.length, avg: avg(low) } };
}
