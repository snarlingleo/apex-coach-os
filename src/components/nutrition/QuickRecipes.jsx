import { useState } from 'react';
import { recipes, GOAL_TAG } from '../../db/recipes';
import { CATEGORIES, defaultCategory } from '../../utils/nutritionStats';
import { toast } from '../../utils/notify';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const BUDGET = ['', '€', '€€', '€€€'];

export default function QuickRecipes({ onAdd, goal }) {
  const [maxTime, setMaxTime] = useState(60);
  const [onlyGoal, setOnlyGoal] = useState(true);
  const [maxBudget, setMaxBudget] = useState(3);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [sortProt, setSortProt] = useState(false);
  const [category, setCategory] = useState(defaultCategory());

  const tag = GOAL_TAG[goal] || goal;
  let list = recipes.filter(
    (r) =>
      r.time <= maxTime &&
      r.budget <= maxBudget &&
      (!onlyGoal || !tag || r.tags.includes(tag)) &&
      (!type || r.meal.includes(type)) &&
      r.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sortProt) list = [...list].sort((a, b) => b.p - a.p);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Recettes ({list.length} sur {recipes.length})</p>
      <input className={input} placeholder="Rechercher une recette" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher une recette" />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-zinc-500">Type</label>
          <select className={input} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous</option>
            <option value="b">Petit-déjeuner</option>
            <option value="l">Déjeuner / dîner</option>
            <option value="s">Collation</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-500">Ajouter dans</label>
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-500">Temps max</label>
          <select className={input} value={maxTime} onChange={(e) => setMaxTime(Number(e.target.value))}>
            <option value={10}>10 min</option>
            <option value={20}>20 min</option>
            <option value={30}>30 min</option>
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
      </div>
      <label className="flex items-center gap-2 text-xs text-zinc-400">
        <input type="checkbox" checked={onlyGoal} onChange={(e) => setOnlyGoal(e.target.checked)} />
        Seulement les recettes adaptées à mon objectif
      </label>
      <label className="flex items-center gap-2 text-xs text-zinc-400">
        <input type="checkbox" checked={sortProt} onChange={(e) => setSortProt(e.target.checked)} />
        Trier par protéines
      </label>

      {list.length === 0 && <p className="text-sm text-zinc-500">Aucune recette ne correspond aux filtres.</p>}
      <ul className="space-y-3 max-h-[28rem] overflow-y-auto">
        {list.map((r) => (
          <li key={r.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
            <div className="flex justify-between gap-2">
              <span className="font-bold">{r.name}</span>
              <span className="text-xs text-zinc-500 whitespace-nowrap">{r.time} min · {BUDGET[r.budget]}</span>
            </div>
            <p className="text-xs text-zinc-400">{r.kcal} kcal · P {r.p} · G {r.c} · L {r.f}</p>
            <p className="text-xs text-zinc-500 mt-1">{r.items.join(', ')}</p>
            <button
              onClick={() => {
                onAdd({ name: r.name, category, kcal: r.kcal, p: r.p, c: r.c, f: r.f });
                toast('Ajouté au journal.');
              }}
              className="mt-2 text-xs px-4 py-1 bg-apex text-white font-bold"
            >
              Ajouter au journal
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
