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
// Fourchette de répétitions selon l'équipement : mouvements lourds 6-10, isolation 10-15
// Fourchette de répétitions selon l'équipement : mouvements lourds 6-10, isolation 10-15
const HEAVY = ['Barre'];
export function repRange(equipment) {
  return HEAVY.includes(equipment) ? { min: 6, max: 10 } : { min: 10, max: 15 };
}

// Suggestion à partir des séries de travail de la dernière séance sur cet exercice
// Double progression : on monte les répétitions jusqu'au haut de la fourchette, puis la charge.
// Le RPE module la décision : effort maximal = on garde, effort facile = on peut monter.
// Poids du corps : une répétition de plus que la série la plus faible.

export function suggestNext(lastSets, bodyweight = false, equipment = '') {
  const sets = (lastSets || []).filter((s) => s.type !== 'drop');
  if (sets.length === 0) return null;
  const top = Math.max(...sets.map((s) => s.weight));

  if (bodyweight) {
    const minReps = Math.min(...sets.map((s) => s.reps));
    return { weight: top, reps: minReps + 1, note: 'Poids du corps : on vise une répétition de plus par série.' };
  }

  const { min, max } = repRange(equipment);
  const atTop = sets.filter((s) => s.weight === top);
  const minReps = Math.min(...atTop.map((s) => s.reps));
  const rpes = atTop.map((s) => s.rpe).filter(Boolean);
  const maxRpe = rpes.length ? Math.max(...rpes) : null;
  const avgRpe = rpes.length ? rpes.reduce((a, b) => a + b, 0) / rpes.length : null;
  const failed = atTop.some((s) => s.type === 'fail');
  const reachedTop = minReps >= max;

  // Effort maximal : on consolide avant de monter
  if (failed || (maxRpe !== null && maxRpe >= 10)) {
    return { weight: top, reps: Math.max(min, minReps), note: 'Série très proche de l’échec : on garde la charge et on consolide.' };
  }
  // Haut de la fourchette atteint : on augmente la charge
  if (reachedTop) {
    return { weight: top + STEP, reps: min, note: `Haut de la fourchette (${max} répétitions) atteint : on augmente la charge.` };
  }
  // Effort facile : on peut viser deux répétitions de plus
  if (avgRpe !== null && avgRpe <= 7) {
    return { weight: top, reps: Math.min(max, minReps + 2), note: 'Effort facile (RPE 7 ou moins) : on vise deux répétitions de plus.' };
  }
  return { weight: top, reps: Math.min(max, Math.max(min, minReps + 1)), note: `On garde la charge et on vise une répétition de plus (fourchette ${min} à ${max}).` };
}

// Plateau : au moins 4 séances, et les 3 dernières ne dépassent pas le meilleur résultat précédent
export function detectPlateau(values) {
  if (!values || values.length < 4) return false;
  const recent = values.slice(-3);
  const before = values.slice(0, -3);
  return Math.max(...recent) <= Math.max(...before);
}
// Mode d'affichage de l'effort : 'rpe' (défaut) ou 'rir'. Le stockage reste en RPE (RIR = 10 - RPE).
export const getEffortMode = () =>
  typeof localStorage !== 'undefined' && localStorage.getItem('effortMode') === 'rir' ? 'rir' : 'rpe';

export const effortLabel = (rpe, mode = 'rpe') => (mode === 'rir' ? `RIR ${10 - rpe}` : `RPE ${rpe}`);
