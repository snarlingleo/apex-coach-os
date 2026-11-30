import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { dayKey } from '../../utils/dateUtils';
import { calcTargets } from '../../utils/coachEngine';
import { getWeights } from '../../utils/weightLog';

function Bar({ pct, over }) {
  return (
    <div className="h-2 bg-black rounded-full overflow-hidden">
      <div
        className={`h-full ${over ? 'bg-red-400' : 'bg-apex'}`}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}

export default function TodaySummary({ profile }) {
  const d = useLiveQuery(async () => {
    const today = dayKey();
    const meals = await db.meals.where('profileId').equals(profile.id).filter((m) => m.date === today).toArray();
    const water = await db.water.where('profileId').equals(profile.id).filter((w) => w.date === today).toArray();
    const sessions = await db.sessions.where('profileId').equals(profile.id).toArray();
    let trained = 0;
    for (const s of sessions) {
      if (dayKey(new Date(s.date)) !== today) continue;
      const sets = (await db.sets.where('sessionId').equals(s.id).toArray()).filter((x) => !x.warmup);
      if (sets.length) trained++;
    }
    return {
      kcal: meals.reduce((a, m) => a + m.kcal, 0),
      prot: meals.reduce((a, m) => a + m.p, 0),
      ml: water.reduce((a, w) => a + w.ml, 0),
      trained
    };
  }, [profile.id]);

  if (!d) return null;

  const t = calcTargets(profile);
  const weighed = getWeights().some((w) => w.date === dayKey());
  const kcalPct = (d.kcal / t.kcal) * 100;
  const remaining = Math.round(t.kcal - d.kcal);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3" aria-label="Résumé du jour">
      <p className="text-sm text-zinc-400">Aujourd'hui</p>

      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>Calories</span>
          <span>{Math.round(d.kcal)} / {t.kcal} kcal</span>
        </div>
        <Bar pct={kcalPct} over={kcalPct > 110} />
        <p className="text-xs text-zinc-500 mt-1">
          {remaining >= 0 ? `Reste ${remaining} kcal` : `Dépassement de ${-remaining} kcal`}
        </p>
      </div>

      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>Protéines</span>
          <span>{Math.round(d.prot)} / {t.p} g</span>
        </div>
        <Bar pct={(d.prot / t.p) * 100} />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-black rounded-lg p-2">
          <p className={`text-base font-bold ${d.trained ? 'text-apex' : ''}`}>{d.trained ? '✓' : '—'}</p>
          <p className="text-zinc-500">Séance</p>
        </div>
        <div className="bg-black rounded-lg p-2">
          <p className="text-base font-bold">{(d.ml / 1000).toFixed(2)} L</p>
          <p className="text-zinc-500">Eau</p>
        </div>
        <div className="bg-black rounded-lg p-2">
          <p className={`text-base font-bold ${weighed ? 'text-apex' : ''}`}>{weighed ? '✓' : '—'}</p>
          <p className="text-zinc-500">Pesée</p>
        </div>
      </div>
    </section>
  );
}
