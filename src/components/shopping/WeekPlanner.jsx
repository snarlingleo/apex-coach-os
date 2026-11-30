import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { recipes } from '../../db/recipes';
import { DAYS } from '../../utils/shopping';
import ConfirmButton from '../ui/ConfirmButton';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function WeekPlanner({ profileId }) {
  const plans = useLiveQuery(
    () => db.plans.where('profileId').equals(profileId).toArray(),
    [profileId]
  );

  const add = (day, recipe) => {
    if (recipe) db.plans.add({ profileId, day, recipe, portions: 1 });
  };
  const setPortions = (p, n) => {
    if (n < 1) return;
    db.plans.update(p.id, { portions: n });
  };
  const clearAll = () => db.plans.where('profileId').equals(profileId).delete();

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-zinc-400">Planning de la semaine</p>
        <ConfirmButton onConfirm={clearAll} label="Tout vider" message="Vider tout le planning ?" />
      </div>

      {DAYS.map((label, day) => {
        const list = (plans || []).filter((p) => p.day === day);
        return (
          <div key={label} className="border border-line rounded-lg p-3 space-y-2">
            <p className="text-sm font-bold">{label}</p>
            {list.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-sm">
                <span className="flex-1">{p.recipe}</span>
                <button onClick={() => setPortions(p, (p.portions || 1) - 1)} className="px-2 border border-line rounded">−</button>
                <span className="w-6 text-center">{p.portions || 1}</span>
                <button onClick={() => setPortions(p, (p.portions || 1) + 1)} className="px-2 border border-line rounded">+</button>
                <ConfirmButton onConfirm={() => db.plans.delete(p.id)} label="✕" message="Retirer ce repas ?" />
              </div>
            ))}
            <select
              className={input}
              value=""
              onChange={(e) => add(day, e.target.value)}
            >
              <option value="">+ Ajouter un repas</option>
              {recipes.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>
        );
      })}
    </section>
  );
}
