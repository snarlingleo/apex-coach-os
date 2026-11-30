import { useLiveQuery } from 'dexie-react-hooks';
import { getActiveProfileId } from '../../db/database';
import { weeklyVolume } from '../../utils/stats';

export default function WeeklyVolume() {
  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? weeklyVolume(id) : {};
  }, []);

  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);

  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400">Volume de la semaine (séries par muscle)</p>
      <p className="text-xs text-zinc-500 mb-2">Repère courant : 10 à 20 séries par muscle et par semaine.</p>
      {entries.length === 0 && <p className="text-sm text-zinc-500">Aucune série cette semaine.</p>}
      <ul className="space-y-2">
        {entries.map(([m, n]) => (
          <li key={m}>
            <div className="flex justify-between text-sm">
              <span>{m}</span>
              <span className={n > 20 ? 'text-red-400' : n >= 10 ? 'text-apex' : 'text-zinc-400'}>{n}</span>
            </div>
            <div className="h-2 bg-black rounded-full overflow-hidden">
              <div
                className={`h-full ${n > 20 ? 'bg-red-400' : 'bg-apex'}`}
                style={{ width: `${Math.min(100, (n / 20) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
