// Les noms correspondent à ceux de programs.js et de la base d'exercices
const FB_A = ['Squat', 'Développé couché', 'Rowing barre', 'Développé militaire', 'Soulevé de terre roumain', 'Élévations latérales', 'Curl biceps', 'Gainage'];
const FB_B = ['Soulevé de terre roumain', 'Développé militaire', 'Tractions', 'Presse à cuisses', 'Dips', 'Rowing haltère', 'Extensions triceps poulie', 'Gainage'];
const PUSH = ['Développé couché', 'Développé incliné haltères', 'Développé militaire', 'Dips', 'Élévations latérales', 'Extensions triceps poulie', 'Oiseau haltères', 'Gainage'];
const PULL = ['Tractions', 'Rowing barre', 'Tirage vertical', 'Rowing haltère', 'Oiseau haltères', 'Curl biceps', 'Curl marteau', 'Gainage'];
const LEGS = ['Squat', 'Soulevé de terre roumain', 'Presse à cuisses', 'Leg curl', 'Leg extension', 'Mollets debout', 'Fentes bulgares', 'Gainage'];
const UPPER_A = ['Développé couché', 'Rowing barre', 'Développé militaire', 'Tirage vertical', 'Élévations latérales', 'Curl biceps', 'Extensions triceps poulie', 'Oiseau haltères'];
const UPPER_B = ['Développé incliné haltères', 'Tractions', 'Dips', 'Rowing haltère', 'Élévations latérales', 'Curl marteau', 'Extensions triceps poulie', 'Oiseau haltères'];
const LOWER_A = ['Squat', 'Soulevé de terre roumain', 'Fentes bulgares', 'Leg curl', 'Leg extension', 'Mollets debout', 'Gainage'];
const LOWER_B = ['Presse à cuisses', 'Hip thrust', 'Soulevé de terre roumain', 'Leg extension', 'Leg curl', 'Mollets debout', 'Gainage'];

const GOAL_INFO = {
  mass: { reps: '6 à 10', rest: 120, text: 'charges lourdes, volume élevé et repos longs pour construire du muscle', extra: 1 },
  cut: { reps: '8 à 12', rest: 90, text: 'on garde les charges pour préserver le muscle pendant le déficit', extra: 0 },
  maintain: { reps: '8 à 12', rest: 90, text: 'volume modéré à élevé pour entretenir et progresser', extra: 0 }
};

const MAX_EX = { beginner: 6, intermediate: 7, advanced: 8 };
const BASE_SETS = { beginner: 3, intermediate: 4, advanced: 4 };
const LIGHT = ['Gainage', 'Mollets debout', 'Oiseau haltères', 'Élévations latérales'];

function day(name, pool, profile, lower = false) {
  const level = profile.level || 'beginner';
  const g = GOAL_INFO[profile.goal] || GOAL_INFO.maintain;
  const names = [...pool];
  if (lower && profile.sex === 'F' && !names.includes('Hip thrust')) names.splice(2, 0, 'Hip thrust');
  const kept = names.slice(0, MAX_EX[level] || 6);
  const base = BASE_SETS[level] || 3;
  return {
    name,
    exercises: kept.map((n, i) => {
      let sets = base;
      if (level !== 'beginner' && i < 3) sets += 1; // exercices de base
      if (profile.goal === 'mass' && i < 2) sets += g.extra;
      if (LIGHT.includes(n)) sets = Math.max(3, sets - 1); // isolation et gainage
      return { name: n, sets: Math.min(6, sets) };
    })
  };
}

export function generateProgram(profile) {
  const d = Math.min(6, Math.max(1, Number(profile.days) || 3));
  const level = profile.level || 'beginner';
  const g = GOAL_INFO[profile.goal] || GOAL_INFO.maintain;
  let name;
  let days;

  if (d <= 2) {
    name = 'Full body ×2';
    days = [day('Full body A', FB_A, profile), day('Full body B', FB_B, profile)];
  } else if (d === 3 && level === 'beginner') {
    name = 'Full body ×3';
    days = [day('Full body A', FB_A, profile), day('Full body B', FB_B, profile), day('Full body C', FB_A, profile)];
  } else if (d === 3) {
    name = 'Push / Pull / Legs';
    days = [day('Push', PUSH, profile), day('Pull', PULL, profile), day('Legs', LEGS, profile, true)];
  } else if (d === 4) {
    name = 'Haut / Bas ×2';
    days = [
      day('Haut A', UPPER_A, profile), day('Bas A', LOWER_A, profile, true),
      day('Haut B', UPPER_B, profile), day('Bas B', LOWER_B, profile, true)
    ];
  } else if (d === 5) {
    name = 'Push / Pull / Legs + Haut / Bas';
    days = [
      day('Push', PUSH, profile), day('Pull', PULL, profile), day('Legs', LEGS, profile, true),
      day('Haut', UPPER_B, profile), day('Bas', LOWER_B, profile, true)
    ];
  } else {
    name = 'Push / Pull / Legs ×2';
    days = [
      day('Push A', PUSH, profile), day('Pull A', PULL, profile), day('Legs A', LEGS, profile, true),
      day('Push B', UPPER_B, profile), day('Pull B', PULL, profile), day('Legs B', LOWER_B, profile, true)
    ];
  }

  return {
    name,
    days,
    reps: g.reps,
    rest: g.rest,
    reason: `${d} jour(s) par semaine, niveau ${
      { beginner: 'débutant', intermediate: 'intermédiaire', advanced: 'avancé' }[level]
    } : ${g.text}.`
  };
}
