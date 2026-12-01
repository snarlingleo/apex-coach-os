import { recipes, GOAL_TAG } from '../db/recipes';
import { calcTargets } from './coachEngine';

const SLOTS = [['b', 0.25], ['l', 0.4], ['d', 0.35]];

export function pickRecipe(profile, slot, maxBudget, used = {}, exclude = '') {
  const t = calcTargets(profile);
  const share = SLOTS.find(([s]) => s === slot)?.[1] ?? 0.3;
  const target = t.kcal * share;
  const tag = GOAL_TAG[profile.goal];

  let pool = recipes.filter((r) => r.meal.includes(slot) && r.budget <= maxBudget && r.name !== exclude);
  const tagged = pool.filter((r) => !tag || r.tags.includes(tag));
  if (tagged.length >= 3) pool = tagged;
  if (!pool.length) return null;

  let best = null;
  let bestScore = Infinity;
  for (const r of pool) {
    const portions = Math.max(1, Math.min(2, Math.round(target / r.kcal)));
    const score =
      Math.abs(r.kcal * portions - target) + (used[r.name] || 0) * 120 - r.p * portions + Math.random() * 40;
    if (score < bestScore) {
      bestScore = score;
      best = { recipe: r.name, portions };
    }
  }
  return best;
}

export function generateWeek(profile, maxBudget = 2) {
  const used = {};
  const out = [];
  for (let day = 0; day < 7; day++) {
    for (const [slot] of SLOTS) {
      const pick = pickRecipe(profile, slot, maxBudget, used);
      if (!pick) continue;
      used[pick.recipe] = (used[pick.recipe] || 0) + 1;
      out.push({ day, slot, ...pick });
    }
  }
  return out;
}
