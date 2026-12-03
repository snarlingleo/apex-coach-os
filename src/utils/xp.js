import { db } from '../db/database';
import { est1RM, isBodyweight } from './progression';
import { calcTargets } from './coachEngine';

export const TITLES = ['Débutant', 'Régulier', 'Confirmé', 'Avancé', 'Expert', 'Élite', 'Légende'];

// Clé de jour AAAA-MM-JJ (heure locale)
export const dayStr = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

// Lundi de la semaine en cours, à minuit
export function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export function levelOf(xp) {
  const level = Math.floor(Math.sqrt(xp / 150)) + 1;
  return {
    level,
    title: TITLES[Math.min(level - 1, TITLES.length - 1)],
    from: 150 * (level - 1) ** 2,
    to: 150 * level ** 2
  };
}

export async function computeXp(profile) {
  const sessions = await db.sessions.where('profileId').equals(profile.id).toArray();
  const finished = sessions.filter((s) => s.endedAt);
  const fin = new Map(finished.map((s) => [s.id, s]));
  const exs = await db.exercises.toArray();
  const exById = new Map(exs.map((e) => [e.id, e]));
  const allSets = (await db.sets.toArray()).filter((s) => fin.has(s.sessionId) && !s.warmup);

  // Séries de travail par séance
  const perSession = {};
  for (const s of allSets) perSession[s.sessionId] = (perSession[s.sessionId] || 0) + 1;

  // Records : meilleur score d'un exercice dans une séance, comparé à toutes les séances précédentes
  const byEx = {};
  for (const s of allSets) ((byEx[s.exerciseId] ||= {})[s.sessionId] ||= []).push(s);
  const records = [];
  for (const [id, bySession] of Object.entries(byEx)) {
    const bw = isBodyweight(exById.get(Number(id)));
    const score = (s) => (bw ? s.reps : est1RM(s.weight, s.reps));
    const list = Object.entries(bySession)
      .map(([sid, arr]) => ({ date: fin.get(Number(sid)).date, top: Math.max(...arr.map(score)) }))
      .sort((a, b) => a.date - b.date);
    let best = 0;
    for (const x of list) {
      if (best > 0 && x.top > best) records.push(x.date);
      best = Math.max(best, x.top);
    }
  }

  const meals = await db.meals.where('profileId').equals(profile.id).toArray();
  const recs = await db.recoveries.where('profileId').equals(profile.id).toArray();
  const measures = await db.measures.where('profileId').equals(profile.id).toArray();
  const mealDays = new Set(meals.filter((m) => m.kcal > 0).map((m) => m.date));
  const recDays = new Set(recs.filter((r) => r.sleep != null).map((r) => r.date));
  const measureDays = new Set(measures.map((m) => m.date));

  const parts = {
    sessions: finished.reduce((a, s) => a + (perSession[s.id] ? 80 + Math.min(40, perSession[s.id] * 2) : 0), 0),
    records: records.length * 50,
    meals: mealDays.size * 20,
    checkins: recDays.size * 10,
    measures: measureDays.size * 15
  };
  const xp = Object.values(parts).reduce((a, b) => a + b, 0);

  // Défis de la semaine
  const ws = weekStart().getTime();
  const wk = dayStr(ws);
  const weekSessions = finished.filter((s) => s.date >= ws && perSession[s.id]);
  const weekSets = weekSessions.reduce((a, s) => a + (perSession[s.id] || 0), 0);
  const proteinTarget = calcTargets(profile).p;
  const protByDay = {};
  for (const m of meals) if (m.date >= wk) protByDay[m.date] = (protByDay[m.date] || 0) + (m.p || 0);
  const proteinDays = Object.values(protByDay).filter((p) => p >= proteinTarget * 0.9).length;
  const checkins = [...recDays].filter((d) => d >= wk).length;
  const weekRecords = records.filter((d) => d >= ws).length;
  const sessionGoal = Math.min(6, Math.max(2, Number(profile.days) || 3));

  const challenges = [
    { id: 'sessions', text: `${sessionGoal} séances`, value: weekSessions.length, goal: sessionGoal },
    { id: 'sets', text: '40 séries de travail', value: weekSets, goal: 40 },
    { id: 'protein', text: `Protéines à 90 % (${proteinTarget} g) pendant 4 jours`, value: proteinDays, goal: 4 },
    { id: 'checkins', text: '5 check-ins de forme', value: checkins, goal: 5 },
    { id: 'record', text: 'Battre 1 record', value: weekRecords, goal: 1 }
  ];

  return { xp, parts, ...levelOf(xp), challenges };
}
