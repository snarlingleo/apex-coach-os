import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { recipes, MEAL_LABEL } from '../../db/recipes';
import { DAYS } from '../../utils/shopping';
import { generateWeek, pickRecipe } from '../../utils/planGenerator';
import { askConfirm, toast } from '../../utils/notify';
import ConfirmButton from '../ui/ConfirmButton';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const byName = Object.fromEntries(recipes.map((r) => [r.name, r]));

export default function WeekPlanner({ profileId }) {
  const [maxBudget, setMaxBudget] = useState(2);
  const plans = useLiveQuery(() => db.plans.where('profileId').equals(profileId).toArray(), [profileId]);
  const profile = useLiveQuery(() => db.profiles.get(profileId), [profileId]);

  const add = (day, recipe) => {
    if (recipe) db.plans.add({ profileId, day, recipe, portions: 1 });
  };
  const setPortions = (p, n) => {
    if (n < 1) return;
    db.plans.update(p.id, { portions: n });
  };
  const clearAll = () => db.plans.where('profileId').equals(profileId).delete();

  async function generate() {
    if (!profile) return;
    if ((plans || []).length && !(await askConfirm('Remplacer le planning actuel par une semaine générée ?'))) return;
    const week = generateWeek(profile, maxBudget);
    await db.plans.where('profileId').equals(profileId).delete();
    await db.plans.bulkAdd(week.map((w) => ({ profileId, ...w })));
    toast('Semaine générée. Les courses sont à jour.');
  }

  async function swap(p) {
    if (!profile) return;
    const slot = p.slot || byName[p.recipe]?.meal[0] || 'l';
    const pick = pickRecipe(profile, slot, maxBudget, {}, p.recipe);
    if (!pick) return toast('Aucune autre recette équivalente.');
    await db.plans.update(p.id, { recipe: pick.recipe, portions: pick.portions });
  }

  const groups = Object.entries(MEAL_LABEL).map(([k, label]) => [
    label,
    recipes.filter((r) => r.meal[0] === k).sort((a, b) => a.name.localeCompare(b.name))
  ]);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-zinc-400">Planning de la semaine</p>
        <ConfirmButton onConfirm={clearAll} label="Tout vider" message="Vider tout le planning ?" />
      </div>

      <div className="border border-apex rounded-xl p-3 space-y-2">
        <p className="text-sm font-bold text-apex">Générer ma semaine ({recipes.length} recettes)</p>
        <p className="text-xs text-zinc-400">3 repas par jour, adaptés à vos calories, vos protéines et votre objectif.</p>
        <select className={input} value={maxBudget} onChange={(e) => setMaxBudget(Number(e.target.value))} aria-label="Budget">
          <option value={1}>Budget économique (€)</option>
          <option value={2}>Budget moyen (€€)</option>
          <option value={3}>Sans limite (€€€)</option>
        </select>
        <button onClick={generate} disabled={!profile} className="w-full p-3 bg-apex text-white font-bold disabled:opacity-40">
          Générer ma semaine
        </button>
      </div>

      {DAYS.map((label, day) => {
        const list = (plans || [])
          .filter((p) => p.day === day)
          .sort((a, b) => 'blds'.indexOf(a.slot || 'l') - 'blds'.indexOf(b.slot || 'l'));
        const kcal = list.reduce((a, p) => a + (byName[p.recipe]?.kcal || 0) * (p.portions || 1), 0);
        const prot = list.reduce((a, p) => a + (byName[p.recipe]?.p || 0) * (p.portions || 1), 0);
        return (
          <div key={label} className="border border-line rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-baseline">
              <p className="text-sm font-bold">{label}</p>
              {kcal > 0 && <p className="text-xs text-zinc-500">{Math.round(kcal)} kcal · {Math.round(prot)} g prot.</p>}
            </div>
            {list.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-sm">
                <span className="flex-1">{p.recipe}</span>
                <button onClick={() => swap(p)} className="px-2 border border-line rounded" aria-label="Remplacer cette recette">↻</button>
                <button onClick={() => setPortions(p, (p.portions || 1) - 1)} className="px-2 border border-line rounded" aria-label="Moins">−</button>
                <span className="w-6 text-center">{p.portions || 1}</span>
                <button onClick={() => setPortions(p, (p.portions || 1) + 1)} className="px-2 border border-line rounded" aria-label="Plus">+</button>
                <ConfirmButton onConfirm={() => db.plans.delete(p.id)} label="✕" message="Retirer ce repas ?" />
              </div>
            ))}
            <select className={input} value="" onChange={(e) => add(day, e.target.value)} aria-label={`Ajouter un repas ${label}`}>
              <option value="">+ Ajouter un repas</option>
              {groups.map(([gl, list2]) => (
                <optgroup key={gl} label={gl}>
                  {list2.map((r) => <option key={r.name} value={r.name}>{r.name} ({r.kcal} kcal)</option>)}
                </optgroup>
              ))}
            </select>
          </div>
        );
      })}
    </section>
  );
}
