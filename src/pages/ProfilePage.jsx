import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { GOALS } from '../utils/coachEngine';

const field = 'w-full bg-card border border-line rounded-lg p-3 text-white';

export default function ProfilePage() {
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  });

  if (!profile) return null;

  const update = (k, v) => db.profiles.update(profile.id, { [k]: v });
  const num = (k) => (e) => update(k, Number(e.target.value));

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-black text-apex">Profil</h1>
      <label className="block text-sm text-zinc-400">Prénom</label>
      <input className={field} value={profile.name} onChange={(e) => update('name', e.target.value)} />
      <label className="block text-sm text-zinc-400">Âge</label>
      <input type="number" className={field} value={profile.age} onChange={num('age')} />
      <label className="block text-sm text-zinc-400">Taille (cm)</label>
      <input type="number" className={field} value={profile.height} onChange={num('height')} />
      <label className="block text-sm text-zinc-400">Poids (kg)</label>
      <input type="number" className={field} value={profile.weight} onChange={num('weight')} />
      <label className="block text-sm text-zinc-400">Objectif</label>
      <select className={field} value={profile.goal} onChange={(e) => update('goal', e.target.value)}>
        {Object.entries(GOALS).map(([k, g]) => (
          <option key={k} value={k}>{g.label}</option>
        ))}
      </select>
      <label className="block text-sm text-zinc-400">Jours d'entraînement par semaine</label>
      <select className={field} value={profile.days} onChange={num('days')}>
        {[2, 3, 4, 5, 6].map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </div>
  );
}
