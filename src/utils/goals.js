import { scopedKey } from './scoped';

const BASE = 'goals';

export function getGoals() {
  try {
    return JSON.parse(localStorage.getItem(scopedKey(BASE))) || {};
  } catch {
    return {};
  }
}

export function saveGoals(g) {
  localStorage.setItem(scopedKey(BASE), JSON.stringify(g));
}
