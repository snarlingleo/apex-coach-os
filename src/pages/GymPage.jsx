import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import ActiveSession from '../components/workout/ActiveSession';
import PlateCalculator from '../components/workout/PlateCalculator';
import LoadChart from '../components/charts/LoadChart';
import ConfirmButton from '../components/ui/ConfirmButton';

export default function GymPage() {
  const [sessionId, setSessionId] = useState(() => {
    const v = Number(localStorage.getItem('activeSessionId'));
    return v || null;
  });

  const history = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    const list = await db.sessions.where('profileId').equals(id).reverse().sortBy('date');
    return Promise.all(
      list.map(async (s) => {
        const sets = await db.sets.where('sessionId').equals(s.id).toArray();
        return { ...s, count: sets.filter((x) => !x.warmup).length };
      })
    );
  }, []);

  async function start() {
    const profileId = await getActiveProfileId();
    const id = await db.sessions.add({ profileId, date: Date.now() });
    localStorage.setItem('activeSessionId', String(id));
    setSessionId(id);
  }

  async function finish() {
    const count = await db.sets.where('sessionId').equals(sessionId).count();
    if (count === 0) await db.sessions.delete(sessionId);
    localStorage.removeItem('activeSessionId');
    setSessionId(null);
  }

  async function remove(id) {
    await db.sets.where('sessionId').equals(id).delete();
    await db.sessions.delete(id);
  }

  if (sessionId) return <ActiveSession sessionId={sessionId} onFinish={finish} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Salle</h1>
      <button onClick={start} className="w-full p-4 rounded-xl bg-apex text-black font-black text-lg">
        Démarrer une séance
      </button>

      <PlateCalculator />
      <LoadChart />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Historique</p>
        {history?.length === 0 && <p className="text-sm text-zinc-500">Aucune séance enregistrée.</p>}
        <ul className="space-y-2 text-sm">
          {history?.map((s) => (
            <li key={s.id} className="flex justify-between items-center">
              <span>{new Date(s.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span className="text-zinc-400">{s.count} séries</span>
              <ConfirmButton
                onConfirm={() => remove(s.id)}
                message="Supprimer cette séance et toutes ses séries ?"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
