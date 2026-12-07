export const notifyState = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

export async function askNotify() {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'default') return Notification.requestPermission();
  return Notification.permission;
}

export async function notifyRestEnd(body) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) await reg.showNotification('Repos terminé', { body, tag: 'rest', vibrate: [200, 100, 200] });
    else new Notification('Repos terminé', { body, tag: 'rest' });
  } catch (e) {
    /* ignoré */
  }
}
