import { db } from '../../db/database';
import { CATEGORIES } from '../../utils/nutritionStats';
import ConfirmButton from '../ui/ConfirmButton';

export default function MealJournal({ meals }) {
  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Journal</p>
      {meals.length === 0 && <p className="text-sm text-zinc-500">Aucun repas enregistré ce jour.</p>}
      {CATEGORIES.map((c) => {
        const list = meals.filter((m) => (m.category || 'snack') === c.id);
        if (!list.length) return null;
        const kcal = list.reduce((a, m) => a + m.kcal, 0);
        return (
          <div key={c.id}>
            <div className="flex justify-between text-xs text-zinc-500 mb-1">
              <span>{c.label}</span>
              <span>{Math.round(kcal)} kcal</span>
            </div>
            <ul className="space-y-1 text-sm">
              {list.map((m) => (
                <li key={m.id} className="flex justify-between items-center gap-2">
                  <span className="flex-1">{m.name}</span>
                  <span className="text-zinc-400">{Math.round(m.kcal)} kcal</span>
                  <ConfirmButton onConfirm={() => db.meals.delete(m.id)} message="Supprimer ce repas ?" />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
