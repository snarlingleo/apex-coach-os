const ACTIVITY = { 2: 1.375, 3: 1.465, 4: 1.55, 5: 1.725, 6: 1.8 };

export const GOALS = {
  mass: { label: 'Prise de masse', delta: 300, protein: 2.0, fat: 0.9 },
  cut: { label: 'Sèche', delta: -400, protein: 2.3, fat: 0.8 },
  maintain: { label: 'Maintien', delta: 0, protein: 1.8, fat: 0.9 }
};

export function calcBMR({ sex, weight, height, age }) {
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(sex === 'F' ? base - 161 : base + 5);
}

export function calcTargets(profile) {
  const goal = GOALS[profile.goal] || GOALS.maintain;
  const factor = ACTIVITY[profile.days] || 1.55;
  const tdee = Math.round(calcBMR(profile) * factor);
  const kcal = tdee + goal.delta;
  const p = Math.round(profile.weight * goal.protein);
  const f = Math.round(profile.weight * goal.fat);
  const c = Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));
  return { tdee, kcal, p, c, f };
}

// Score de forme sur 100, à partir de valeurs de 1 (mauvais) à 5 (excellent)
export function formScore({ sleep = 3, soreness = 3, stress = 3 }) {
  const s = sleep * 0.45 + (6 - soreness) * 0.3 + (6 - stress) * 0.25;
  return Math.round((s / 5) * 100);
}

export function formLabel(score) {
  if (score >= 75) return 'Prêt pour une séance intense';
  if (score >= 50) return 'Séance normale';
  return 'Séance légère ou repos conseillé';
}
