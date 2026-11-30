import { useState } from 'react';
import { recipes } from '../../db/recipes';
import { CATEGORIES, defaultCategory } from '../../utils/nutritionStats';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const BUDGET = ['', '€', '€€', '€€€'];

export default function QuickRecipes({ onAdd, goal }) {
  const [maxTime, setMaxTime] = useState(60);
  const [onlyGoal, setOnlyGoal] = useState(true);
  const [maxBudget, setMaxBudget] = useState(3);
  const [category, setCategory] = useState(defaultCategory());

  const list = recipes.filter(
    (r) => r.time <= maxTime && r.budget <= maxBudget && (!onlyGoal || !goal || r.tags.includes(goal))
  );

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Recettes rapides</p>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-xs text-zinc-500">Temps max</label>
          <select className={input} value={maxTime} onChange={(e) => setMaxTime(Number(e.target.value))}>
            <option value={10}>10 min</option>
            <option value={20}>20 min</option>
            <option value={60}>Tous</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-500">Budget</label>
          <select className={input} value={maxBudget} onChange={(e) => setMaxBudget(Number(e.target.value))}>
            <option value={1}>€</option>
            <option value={2}>€€ max</option>
            <option value={3}>Tous</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-500">Repas</label>
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-xs text-zinc-400">
        <input type="checkbox" checked={onlyGoal} onChange={(e) => setOnlyGoal(e.target.checked)} />
        Seulement les recettes adaptées à mon objectif
      </label>

      {list.length === 0 && <p className="text-sm text-zinc-500">Aucune recette ne correspond aux filtres.</p>}
      <ul className="space-y-3">
        {list.map((r) => (
          <li key={r.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
            <div className="flex justify-between">
              <span className="font-bold">{r.name}</span>
              <span className="text-xs text-zinc-500">{r.time} min · {BUDGET[r.budget]}</span>
            </div>
            <p className="text-xs text-zinc-400">{r.kcal} kcal · P {r.p} · G {r.c} · L {r.f}</p>
            <p className="text-xs text-zinc-500 mt-1">{r.items.join(', ')}</p>
            <button
              onClick={() => onAdd({ name: r.name, category, kcal: r.kcal, p: r.p, c: r.c, f: r.f })}
              className="mt-2 text-xs px-3 py-1 rounded-lg bg-apex text-black font-bold"
            >
              Ajouter au journal
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
