const STEP = 2.5;

// Échauffement : 4 paliers en pourcentage de la charge de travail, arrondis à 2,5 kg
export function warmupSets(workWeight, bar = 20) {
  if (!workWeight || workWeight <= bar + 10) return [];
  const round = (x) => Math.max(bar, Math.round(x / STEP) * STEP);
  return [
    { weight: round(workWeight * 0.4), reps: 10 },
    { weight: round(workWeight * 0.6), reps: 5 },
    { weight: round(workWeight * 0.8), reps: 3 },
    { weight: round(workWeight * 0.9), reps: 1 }
  ];
}

// Suggestion à partir des séries de travail de la dernière séance sur cet exercice
// Règle : si toutes les séries atteignent 10 répétitions ou plus, +2,5 kg. Sinon, même charge.
export function suggestNext(lastSets) {
  if (!lastSets || lastSets.length === 0) return null;
  const top = Math.max(...lastSets.map((s) => s.weight));
  const atTop = lastSets.filter((s) => s.weight === top);
  const allDone = atTop.every((s) => s.reps >= 10);
  return allDone
    ? { weight: top + STEP, reps: 8, note: 'Toutes les séries à 10 répétitions ou plus : on augmente.' }
    : { weight: top, reps: Math.min(...atTop.map((s) => s.reps)) + 1, note: 'On garde la charge et on vise une répétition de plus.' };
}
