const KEY = 'theme';

export const getTheme = () => localStorage.getItem(KEY) || 'dark';

export function applyTheme() {
  const t = getTheme();
  const light = t === 'light' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.classList.toggle('light', light);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', light ? '#fafafa' : '#000000');
}

export function setTheme(t) {
  localStorage.setItem(KEY, t);
  applyTheme();
}
