import { dayKey } from './dateUtils';
import { getWeights } from './weightLog';
import { weekSessions } from './summary';

const KEY = 'reminders';
export const DEFAULT_REMINDERS = { weigh: true, train: true, notify: false, weighHour: 8, trainHour: 18 };

export function getReminders() {
  try {
    return { ...DEFAULT_REMINDERS, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch {
    return { ...DEFAULT_REMINDERS };
  }
}

export function saveReminders(r) {
  localStorage.setItem(KEY, JSON.stringify(r));
}

// Rappels à afficher maintenant
export async function pendingReminders(profile) {
  const r = getReminders();
  const h = new Date().getHours();
  const out = [];

  if (r.weigh && h >= r.weighHour && !getWeights().some((w) => w.date === dayKey())) {
    out.push({ kind: 'weigh', text: 'Pesée du jour non enregistrée.', tab: 'profile' });
  }

  if (r.train && h >= r.trainHour) {
    const list = await weekSessions(profile.id);
    const today = list.some((s) => dayKey(new Date(s.date)) === dayKey());
    if (!today && list.length < profile.days) {
      out.push({
        kind: 'train',
        text: `Séance : ${list.length}/${profile.days} cette semaine, rien d'enregistré aujourd'hui.`,
        tab: 'gym'
      });
    }
  }
  return out;
}

// Notification système (uniquement si l'application est ouverte ou en arrière-plan)
export async function notifyOnce(item) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const log = JSON.parse(localStorage.getItem('notifiedDay') || '{}');
    if (log[item.kind] === dayKey()) return;
    log[item.kind] = dayKey();
    localStorage.setItem('notifiedDay', JSON.stringify(log));
    const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) await reg.showNotification('APEX COACH OS', { body: item.text });
    else new Notification('APEX COACH OS', { body: item.text });
  } catch {
    /* ignoré */
  }
}
