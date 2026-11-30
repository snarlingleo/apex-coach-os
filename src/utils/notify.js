// Notifications et dialogues intégrés (affichés par DialogHost)
export function toast(text) {
  window.dispatchEvent(new CustomEvent('apex-toast', { detail: text }));
}

export function askConfirm(message) {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent('apex-dialog', { detail: { type: 'confirm', message, resolve } }));
  });
}

// Retourne le texte saisi, ou null si annulé
export function askText(message, defaultValue = '') {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent('apex-dialog', { detail: { type: 'text', message, defaultValue, resolve } }));
  });
}
