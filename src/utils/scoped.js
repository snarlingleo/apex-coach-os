export function scopedKey(base) {
  const id = localStorage.getItem('activeProfileId');
  if (!id) return base;
  const key = `${base}:${id}`;
  if (localStorage.getItem(key) === null) {
    const legacy = localStorage.getItem(base);
    if (legacy !== null && !localStorage.getItem(`${base}:claimedBy`)) {
      localStorage.setItem(key, legacy);
      localStorage.setItem(`${base}:claimedBy`, id);
    }
  }
  return key;
}
