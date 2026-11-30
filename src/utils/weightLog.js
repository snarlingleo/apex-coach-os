import { dayKey } from './dateUtils';

const KEY = 'weightLog';

export function getWeights() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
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
  localStorage.setItem(KEY, JSON.stringify(list));
}
