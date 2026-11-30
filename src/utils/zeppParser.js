// Format attendu : première ligne "date,sleep", puis une ligne par nuit (ex. 2026-11-30,7.5)
export function parseZeppCsv(text) {
  const lines = text.trim().split(/\r?\n/).slice(1);
  return lines
    .map((l) => l.split(/[,;]/))
    .filter((c) => c.length >= 2 && !isNaN(Number(c[1].replace(',', '.'))))
    .map((c) => ({ date: c[0].trim(), sleepHours: Number(c[1].replace(',', '.')) }));
}

// Convertit des heures de sommeil en note de 1 à 5
export function sleepToScore(h) {
  if (h >= 8) return 5;
  if (h >= 7) return 4;
  if (h >= 6) return 3;
  if (h >= 5) return 2;
  return 1;
}
