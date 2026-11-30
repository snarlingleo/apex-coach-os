const K = 'pinHash';
const S = 'pinSalt';
const F = 'pinFails';
const L = 'pinLockUntil';

async function hash(pin, salt) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const hasPin = () => Boolean(localStorage.getItem(K));
export const validPinFormat = (p) => /^\d{4,8}$/.test(p);

export async function setPin(pin) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((b) => b.toString(16)).join('');
  localStorage.setItem(S, salt);
  localStorage.setItem(K, await hash(pin, salt));
  localStorage.removeItem(F);
  localStorage.removeItem(L);
}

export function removePin() {
  [K, S, F, L].forEach((k) => localStorage.removeItem(k));
}

export function lockedSeconds() {
  const until = Number(localStorage.getItem(L) || 0);
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

// Retourne true si le PIN est correct. Après 5 erreurs : blocage de 30 secondes.
export async function verifyPin(pin) {
  if (lockedSeconds() > 0) return false;
  const ok = (await hash(pin, localStorage.getItem(S) || '')) === localStorage.getItem(K);
  if (ok) {
    localStorage.removeItem(F);
    return true;
  }
  const fails = Number(localStorage.getItem(F) || 0) + 1;
  if (fails >= 5) {
    localStorage.setItem(L, String(Date.now() + 30000));
    localStorage.setItem(F, '0');
  } else {
    localStorage.setItem(F, String(fails));
  }
  return false;
}
