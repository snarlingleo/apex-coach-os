import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { calcTargets } from '../utils/coachEngine';
import { dayKey } from '../utils/dateUtils';
import MacroDashboard from '../components/nutrition/MacroDashboard';
import QuickRecipes from '../components/nutrition/QuickRecipes';
import FoodLogger from '../components/nutrition/FoodLogger';
import ConfirmButton from '../components/ui/ConfirmButton';

export default function NutritionPage() {
  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    const profile = id ? await db.profiles.get(id) : null;
    const meals = id
      ? await db.meals.where('profileId').equals(id).filter((m) => m.date === dayKey()).toArray()
      : [];
    return { id, profile, meals };
  }, []);

  if (!data?.profile) return null;

  const targets = calcTargets(data.profile);
  const totals = data.meals.reduce(
    (a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  const add = (m) => db.meals.add({ profileId: data.id, date: dayKey(), ...m });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Nutrition</h1>
      <MacroDashboard totals={totals} targets={targets} />
      <FoodLogger onAdd={add} />
      <QuickRecipes onAdd={add} />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Journal du jour</p>
        {data.meals.length === 0 && <p className="text-sm text-zinc-500">Aucun repas enregistré.</p>}
        <ul className="space-y-2 text-sm">
          {data.meals.map((m) => (
            <li key={m.id} className="flex justify-between items-center gap-2">
              <span className="flex-1">{m.name}</span>
              <span className="text-zinc-400">{Math.round(m.kcal)} kcal</span>
              <ConfirmButton onConfirm={() => db.meals.delete(m.id)} message="Supprimer ce repas ?" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
