// Format : première ligne "date,sleep" (colonne facultative "rhr" = fréquence cardiaque au repos)
// Exemple : 2026-11-30,7.5,58
const num = (v) => Number(String(v ?? '').trim().replace(',', '.'));

export function parseZeppCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const head = lines[0].split(/[,;]/).map((h) => h.trim().toLowerCase());
  const iDate = head.indexOf('date') >= 0 ? head.indexOf('date') : 0;
  const iSleep = head.indexOf('sleep') >= 0 ? head.indexOf('sleep') : 1;
  const iRhr = head.findIndex((h) => h === 'rhr' || h === 'hr');

  const rows = [];
  for (const l of lines.slice(1)) {
    const c = l.split(/[,;]/);
    const sleepHours = num(c[iSleep]);
    if (!c[iDate] || !isFinite(sleepHours) || c[iSleep] === undefined || String(c[iSleep]).trim() === '') continue;
    const row = { date: c[iDate].trim(), sleepHours };
    if (iRhr >= 0) {
      const r = num(c[iRhr]);
      if (isFinite(r) && r > 0) row.rhr = r;
    }
    rows.push(row);
  }
  return rows;
}

// Convertit des heures de sommeil en note de 1 à 5
export function sleepToScore(h) {
  if (h >= 8) return 5;
  if (h >= 7) return 4;
  if (h >= 6) return 3;
  if (h >= 5) return 2;
  return 1;
}
