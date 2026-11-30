const STEP = 2.5;

export const isBodyweight = (ex) => ex?.equipment === 'Poids du corps';

// Durée de repos globale (réglable dans l'onglet Salle)
export const getRestDefault = () => Number(localStorage.getItem('restSeconds')) || 90;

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

// 1RM estimé (formule d'Epley)
export function est1RM(weight, reps) {
  if (!reps || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

// Suggestion à partir des séries de travail de la dernière séance sur cet exercice
// Charge : si toutes les séries à la charge max atteignent 10 répétitions, +2,5 kg.
// Poids du corps : une répétition de plus que la série la plus faible.
export function suggestNext(lastSets, bodyweight = false) {
  if (!lastSets || lastSets.length === 0) return null;
  const top = Math.max(...lastSets.map((s) => s.weight));
  if (bodyweight) {
    const minReps = Math.min(...lastSets.map((s) => s.reps));
    return { weight: top, reps: minReps + 1, note: 'Poids du corps : on vise une répétition de plus par série.' };
  }
  const atTop = lastSets.filter((s) => s.weight === top);
  const allDone = atTop.every((s) => s.reps >= 10);
  return allDone
    ? { weight: top + STEP, reps: 8, note: 'Toutes les séries à 10 répétitions ou plus : on augmente.' }
    : { weight: top, reps: Math.min(...atTop.map((s) => s.reps)) + 1, note: 'On garde la charge et on vise une répétition de plus.' };
}

// Plateau : au moins 4 séances, et les 3 dernières ne dépassent pas le meilleur résultat précédent
export function detectPlateau(values) {
  if (!values || values.length < 4) return false;
  const recent = values.slice(-3);
  const before = values.slice(0, -3);
  return Math.max(...recent) <= Math.max(...before);
}
