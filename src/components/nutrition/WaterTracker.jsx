import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';

const GOAL_ML = 2500;

export default function WaterTracker({ profileId, day }) {
  const rows = useLiveQuery(
    () => db.water.where('profileId').equals(profileId).filter((w) => w.date === day).toArray(),
    [profileId, day]
  );
  const total = (rows || []).reduce((a, w) => a + w.ml, 0);
  const pct = Math.min(100, Math.round((total / GOAL_ML) * 100));

  const add = (ml) => db.water.add({ profileId, date: day, ml });
  const undo = async () => {
    if (rows?.length) await db.water.delete(rows[rows.length - 1].id);
  };

  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <div className="flex justify-between text-sm text-zinc-400">
        <span>Hydratation</span>
        <span>{(total / 1000).toFixed(2)} / {(GOAL_ML / 1000).toFixed(1)} L</span>
      </div>
      <div className="h-2 bg-black rounded-full overflow-hidden my-2">
        <div className="h-full bg-apex" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex gap-2">
        {[250, 500, 750].map((ml) => (
          <button key={ml} onClick={() => add(ml)} className="flex-1 p-2 rounded-lg border border-line text-sm">
            +{ml} ml
          </button>
        ))}
        <button onClick={undo} disabled={!rows?.length} className="px-3 rounded-lg border border-line text-sm disabled:opacity-30">
          Annuler
        </button>
      </div>
      <p className="text-xs text-zinc-500 mt-2">Objectif indicatif de 2,5 L par jour.</p>
    </section>
  );
}
