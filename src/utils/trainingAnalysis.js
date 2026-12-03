import { db } from '../db/database';
import { suggestNext, detectPlateau, est1RM, isBodyweight } from './progression';
import { formScore } from './coachEngine';
import { dayKey } from './dateUtils';

const DAY = 86400000;
const STEP = 2.5;
const SMALL = ['Biceps', 'Triceps', 'Mollets', 'Abdominaux'];
// Seuils du score de forme (échelle /100) : ajustables ici
const FORM_LIGHT = 40;
const FORM_DELOAD = 25;

const roundStep = (x) => Math.round(x / STEP) * STEP;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

export async function analyze(profile) {
  const now = Date.now();
  const sessions = await db.sessions.where('profileId').equals(profile.id).toArray();
  const sDate = new Map(sessions.map((s) => [s.id, s.date]));
  const exs = await db.exercises.toArray();
  const exById = new Map(exs.map((e) => [e.id, e]));
  const sets = (await db.sets.toArray()).filter((s) => sDate.has(s.sessionId) && !s.warmup);

  // Historique par exercice
  const per = {};
  for (const s of sets) ((per[s.exerciseId] ||= {})[s.sessionId] ||= []).push(s);
  const last = {};
  const plateaus = [];
  for (const [id, bySession] of Object.entries(per)) {
    const ex = exById.get(Number(id));
    const bw = isBodyweight(ex);
    const list = Object.entries(bySession)
      .map(([sid, arr]) => ({ date: sDate.get(Number(sid)), arr }))
      .sort((a, b) => a.date - b.date);
    last[id] = list[list.length - 1].arr;
    const values = list.slice(-8).map((x) => Math.max(...x.arr.map((s) => (bw ? s.reps : est1RM(s.weight, s.reps)))));
    if (detectPlateau(values)) plateaus.push(ex?.name || '?');
  }

  // Volume hebdomadaire par muscle
  const week = {};
  const seen = new Set();
  for (const s of sets) {
    const muscle = exById.get(s.exerciseId)?.muscle;
    if (!muscle) continue;
    if (s.date >= now - 28 * DAY) seen.add(muscle);
    if (s.date >= now - 7 * DAY) week[muscle] = (week[muscle] || 0) + 1;
  }
  const volume = [...seen].map((m) => {
    const [min, max] = SMALL.includes(m) ? [6, 16] : [10, 20];
    const n = week[m] || 0;
    return { muscle: m, sets: n, min, max, state: n < min ? 'low' : n > max ? 'high' : 'ok' };
  }).sort((a, b) => b.sets - a.sets);

  // Quatre semaines d'affilée avec au moins 2 séances
  const dates = sessions.map((s) => s.date);
  let streakWeeks = true;
  for (let w = 0; w < 4; w++) {
    const n = dates.filter((d) => d >= now - (w + 1) * 7 * DAY && d < now - w * 7 * DAY).length;
    if (n < 2) streakWeeks = false;
  }

  // Forme sur les derniers jours
  const recs = (await db.recoveries.where('profileId').equals(profile.id).toArray())
    .sort((a, b) => a.date.localeCompare(b.date));
  const recent = recs.filter((r) => r.sleep != null).slice(-5);
  const formAvg = recent.length >= 3
    ? Math.round(mean(recent.map((r) => formScore({ sleep: r.sleep ?? 3, soreness: r.soreness ?? 3, stress: r.stress ?? 3 }))))
    : null;

  // Fréquence cardiaque au repos
  const withHr = recs.filter((r) => r.rhr);
  const todayRec = recs.find((r) => r.date === dayKey());
  const past = withHr.filter((r) => r.date !== dayKey()).slice(-14);
  const base = past.length >= 3 ? mean(past.map((r) => r.rhr)) : null;
  const todayHr = withHr.find((r) => r.date === dayKey())?.rhr;
  const rhrUp = Boolean(todayHr && base && todayHr >= base + 5);
  const sleepLow = todayRec?.sleep != null && todayRec.sleep <= 2;

  // Décision
  const reasons = [];
  let mode = 'normal';
  if (plateaus.length >= 3) { mode = 'deload'; reasons.push(`${plateaus.length} exercices en plateau (${plateaus.slice(0, 3).join(', ')}).`); }
  if (streakWeeks && (plateaus.length >= 1 || (formAvg !== null && formAvg < 55))) {
    mode = 'deload';
    reasons.push('4 semaines d’entraînement régulier avec des signes de fatigue ou de stagnation.');
  }
  if (formAvg !== null && formAvg < FORM_DELOAD) { mode = 'deload'; reasons.push(`Forme très basse (${formAvg}/100 en moyenne sur 5 jours).`); }
  if (mode === 'normal') {
    if (rhrUp && sleepLow) { mode = 'light'; reasons.push(`Fréquence cardiaque au repos haute (${todayHr} bpm pour ${Math.round(base)} habituels) et sommeil faible.`); }
    else if (formAvg !== null && formAvg < FORM_LIGHT) { mode = 'light'; reasons.push(`Forme basse (${formAvg}/100 en moyenne sur 5 jours).`); }
  }

  const tips = [];
  for (const v of volume) {
    if (v.state === 'low') tips.push(`${v.muscle} : ${v.sets} séries sur 7 jours, sous le repère de ${v.min}. Ajoutez 2 à 4 séries.`);
    if (v.state === 'high') tips.push(`${v.muscle} : ${v.sets} séries sur 7 jours, au-dessus de ${v.max}. Réduisez pour mieux récupérer.`);
  }
  if (plateaus.length && mode === 'normal') tips.push(`Plateau sur : ${plateaus.join(', ')}. Variez les répétitions ou l’exercice.`);

  return { mode, reasons, plateaus, volume, tips, last, formAvg };
}

// Charge et répétitions proposées pour un exercice, selon le mode
export function suggestFor(analysis, ex) {
  const lastSets = analysis?.last?.[ex.id];
  if (!lastSets?.length) return null;
  const bw = isBodyweight(ex);
  const s = suggestNext(lastSets, bw);
  if (!s) return null;
  if (analysis.mode === 'deload' && !bw) return { weight: Math.max(0, roundStep(s.weight * 0.9)), reps: 8 };
  return { weight: s.weight, reps: s.reps };
}

// Séries ajustées selon le mode
export function adjustSets(sets, mode) {
  if (mode === 'deload') return Math.max(2, Math.ceil(sets / 2));
  if (mode === 'light') return Math.max(2, sets - 1);
  return sets;
}
