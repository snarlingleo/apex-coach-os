import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { calcTargets } from '../utils/coachEngine';
import { dayKey } from '../utils/dateUtils';
import MacroDashboard from '../components/nutrition/MacroDashboard';
import QuickRecipes from '../components/nutrition/QuickRecipes';
import FoodLogger from '../components/nutrition/FoodLogger';
import DayNav from '../components/nutrition/DayNav';
import WaterTracker from '../components/nutrition/WaterTracker';
import MealTemplates from '../components/nutrition/MealTemplates';
import WeekAverages from '../components/nutrition/WeekAverages';
import MealJournal from '../components/nutrition/MealJournal';

export default function NutritionPage() {
  const [day, setDay] = useState(dayKey());

  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    const profile = id ? await db.profiles.get(id) : null;
    const meals = id
      ? await db.meals.where('profileId').equals(id).filter((m) => m.date === day).toArray()
      : [];
    return { id, profile, meals };
  }, [day]);

  if (!data?.profile) return null;

  const targets = calcTargets(data.profile);
  const totals = data.meals.reduce(
    (a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  const add = (m) => db.meals.add({ profileId: data.id, date: day, ...m });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Nutrition</h1>
      <DayNav day={day} onChange={setDay} />
      <MacroDashboard totals={totals} targets={targets} />
      <WaterTracker profileId={data.id} day={day} />
      <MealJournal meals={data.meals} />
      <FoodLogger onAdd={add} />
      <QuickRecipes onAdd={add} goal={data.profile.goal} />
      <MealTemplates meals={data.meals} onAdd={add} />
      <WeekAverages profileId={data.id} targets={targets} />
    </div>
  );
}
