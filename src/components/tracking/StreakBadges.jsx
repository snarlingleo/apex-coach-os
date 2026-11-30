import { useLiveQuery } from 'dexie-react-hooks';
import { progressStats } from '../../utils/summary';

export default function StreakBadges({ profileId }) {
  const p = useLiveQuery(() => progressStats(profileId), [profileId]);
  if (!p) return null;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Régularité</p>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-black rounded-lg p-2">
          <p className="text-xl font-bold text-apex">{p.current}</p>
          <p className="text-xs text-zinc-500">Série en cours (jours)</p>
        </div>
        <div className="bg-black rounded-lg p-2">
          <p className="text-xl font-bold">{p.best}</p>
          <p className="text-xs text-zinc-500">Meilleure série</p>
        </div>
        <div className="bg-black rounded-lg p-2">
          <p className="text-xl font-bold">{p.totalSessions}</p>
          <p className="text-xs text-zinc-500">Séances</p>
        </div>
      </div>
      <p className="text-xs text-zinc-500">Un jour compte s'il contient une séance ou un repas enregistré.</p>
      <div className="flex flex-wrap gap-2">
        {p.badges.map((b) => (
          <span
            key={b.id}
            className={`text-xs px-2 py-1 rounded-full border ${b.earned ? 'border-apex text-apex' : 'border-line text-zinc-600'}`}
          >
            {b.earned ? '✓ ' : ''}{b.label}
          </span>
        ))}
      </div>
    </section>
  );
}
