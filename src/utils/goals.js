const KEY = 'goals';

export function getGoals() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function saveGoals(g) {
  localStorage.setItem(KEY, JSON.stringify(g));
}
