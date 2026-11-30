import { recipes } from '../../db/recipes';

export default function QuickRecipes({ onAdd }) {
  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400 mb-2">Recettes rapides</p>
      <ul className="space-y-3">
        {recipes.map((r) => (
          <li key={r.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
            <div className="flex justify-between">
              <span className="font-bold">{r.name}</span>
              <span className="text-xs text-zinc-500">{r.time} min</span>
            </div>
            <p className="text-xs text-zinc-400">
              {r.kcal} kcal · P {r.p} · G {r.c} · L {r.f}
            </p>
            <p className="text-xs text-zinc-500 mt-1">{r.items.join(', ')}</p>
            <button onClick={() => onAdd(r)} className="mt-2 text-xs px-3 py-1 rounded-lg bg-apex text-black font-bold">
              Ajouter au journal
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
