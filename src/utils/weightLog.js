import { dayKey } from './dateUtils';
import { scopedKey } from './scoped';

const BASE = 'weightLog';

export function toTime(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function getWeights() {
  try {
    return JSON.parse(localStorage.getItem(scopedKey(BASE))) || [];
  } catch {
    return [];
  }
}

// Une pesée par jour : la dernière saisie remplace la précédente
export function saveWeight(kg) {
  const day = dayKey();
  const list = getWeights().filter((w) => w.date !== day);
  list.push({ date: day, kg: Number(kg) });
  list.sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(scopedKey(BASE), JSON.stringify(list));
}

// Ajoute la moyenne mobile (par défaut sur 7 jours) à chaque pesée
export function withMovingAverage(list, days = 7) {
  return list.map((w) => {
    const t = toTime(w.date);
    const win = list.filter((x) => {
      const d = (t - toTime(x.date)) / 86400000;
      return d >= 0 && d < days;
    });
    const avg = win.reduce((a, x) => a + x.kg, 0) / win.length;
    return { ...w, avg: Math.round(avg * 100) / 100 };
  });
}

// Tendance en kg par semaine (régression sur 28 jours). Null si les données sont insuffisantes.
export function weeklyTrend(list) {
  const now = Date.now();
  const recent = list.filter((w) => now - toTime(w.date) <= 28 * 86400000);
  if (recent.length < 4) return null;
  const t0 = toTime(recent[0].date);
  const xs = recent.map((w) => (toTime(w.date) - t0) / 86400000);
  if (xs[xs.length - 1] < 14) return null;
  const ys = recent.map((w) => w.kg);
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  if (den === 0) return null;
  return (num / den) * 7;
}
