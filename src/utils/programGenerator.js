// Les noms correspondent à ceux de programs.js et de la base d'exercices
const FB_A = ['Squat', 'Développé couché', 'Rowing barre', 'Élévations latérales', 'Curl biceps', 'Gainage'];
const FB_B = ['Soulevé de terre roumain', 'Développé militaire', 'Tractions', 'Presse à cuisses', 'Dips', 'Extensions triceps poulie'];
const PUSH = ['Développé couché', 'Développé incliné haltères', 'Développé militaire', 'Élévations latérales', 'Extensions triceps poulie', 'Dips'];
const PULL = ['Tractions', 'Rowing barre', 'Tirage vertical', 'Rowing haltère', 'Oiseau haltères', 'Curl biceps', 'Curl marteau'];
const LEGS = ['Squat', 'Soulevé de terre roumain', 'Presse à cuisses', 'Leg curl', 'Leg extension', 'Mollets debout', 'Gainage'];
const UPPER_A = ['Développé couché', 'Rowing barre', 'Développé militaire', 'Tirage vertical', 'Curl biceps', 'Extensions triceps poulie'];
const UPPER_B = ['Développé incliné haltères', 'Tractions', 'Élévations latérales', 'Rowing haltère', 'Curl marteau', 'Dips'];
const LOWER_A = ['Squat', 'Soulevé de terre roumain', 'Fentes bulgares', 'Leg curl', 'Mollets debout', 'Gainage'];
const LOWER_B = ['Presse à cuisses', 'Hip thrust', 'Leg extension', 'Leg curl', 'Mollets debout', 'Gainage'];

const GOAL_INFO = {
  mass: { reps: '6 à 10', rest: 120, text: 'charges lourdes et repos longs pour construire du volume musculaire' },
  cut: { reps: '8 à 12', rest: 90, text: 'on garde les charges pour préserver le muscle pendant le déficit' },
  maintain: { reps: '8 à 12', rest: 90, text: 'volume modéré pour entretenir vos acquis' }
};

const MAX_EX = { beginner: 5, intermediate: 6, advanced: 7 };
const BASE_SETS = { beginner: 3, intermediate: 3, advanced: 4 };

function day(name, pool, profile, lower = false) {
  const level = profile.level || 'beginner';
  let names = [...pool];
  if (lower && profile.sex === 'F' && !names.includes('Hip thrust')) names.splice(2, 0, 'Hip thrust');
  names = names.slice(0, MAX_EX[level] || 5);
  const base = BASE_SETS[level] || 3;
  return {
    name,
    exercises: names.map((n, i) => ({
      name: n,
      // Les 2 premiers exercices (base) reçoivent une série de plus, sauf pour les débutants
      sets: Math.min(5, base + (level !== 'beginner' && i < 2 ? 1 : 0))
    }))
  };
}

export function generateProgram(profile) {
  const d = Number(profile.days) || 3;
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
      day('Push B', PUSH, profile), day('Pull B', PULL, profile), day('Legs B', LEGS, profile, true)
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
