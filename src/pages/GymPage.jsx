import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import ActiveSession from '../components/workout/ActiveSession';
import PlateCalculator from '../components/workout/PlateCalculator';
import ProgramPicker from '../components/workout/ProgramPicker';
import SessionDetail from '../components/workout/SessionDetail';
import ExerciseManager from '../components/workout/ExerciseManager';
import WeeklyVolume from '../components/workout/WeeklyVolume';
import Records from '../components/workout/Records';
import LoadChart from '../components/charts/LoadChart';
import ConfirmButton from '../components/ui/ConfirmButton';
import NumField from '../components/ui/NumField';
import { getRestDefault } from '../utils/progression';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function GymPage() {
  const [sessionId, setSessionId] = useState(() => {
    const v = Number(localStorage.getItem('activeSessionId'));
    return v || null;
  });
  const [openId, setOpenId] = useState(null);
  const [rest, setRest] = useState(getRestDefault());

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

  async function create(plan = [], label = '') {
    const profileId = await getActiveProfileId();
    const id = await db.sessions.add({ profileId, date: Date.now(), plan, label });
    localStorage.setItem('activeSessionId', String(id));
    setSessionId(id);
  }

  async function duplicate(s) {
    const sets = (await db.sets.where('sessionId').equals(s.id).sortBy('date')).filter((x) => !x.warmup);
    const order = [];
    const count = {};
    for (const x of sets) {
      if (!(x.exerciseId in count)) {
        count[x.exerciseId] = 0;
        order.push(x.exerciseId);
      }
      count[x.exerciseId]++;
    }
    await create(
      order.map((id) => ({ exerciseId: id, sets: count[id] })),
      `${s.label || 'Séance'} (copie)`
    );
  }

  async function finish() {
    const count = await db.sets.where('sessionId').equals(sessionId).count();
    if (count === 0) await db.sessions.delete(sessionId);
    else await db.sessions.update(sessionId, { endedAt: Date.now() });
    localStorage.removeItem('activeSessionId');
    setSessionId(null);
  }

  async function remove(id) {
    await db.sets.where('sessionId').equals(id).delete();
    await db.sessions.delete(id);
  }

  function saveRest(v) {
    localStorage.setItem('restSeconds', String(v));
    setRest(v);
  }

  if (sessionId) return <ActiveSession sessionId={sessionId} onFinish={finish} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Salle</h1>

      <button onClick={() => create()} className="w-full p-4 rounded-xl bg-apex text-black font-black text-lg">
        Démarrer une séance libre
      </button>

      <ProgramPicker onStart={create} />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Repos par défaut (secondes)</p>
        <NumField className={input} value={rest} min={15} max={600} onCommit={saveRest} />
        <p className="text-xs text-zinc-500 mt-1">Chaque exercice peut avoir son propre repos, réglable pendant la séance.</p>
      </section>

      <WeeklyVolume />
      <Records />
      <LoadChart />
      <PlateCalculator />
      <ExerciseManager />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Historique</p>
        {history?.length === 0 && <p className="text-sm text-zinc-500">Aucune séance enregistrée.</p>}
        <ul className="space-y-3 text-sm">
          {history?.map((s) => (
            <li key={s.id}>
              <div className="flex justify-between items-center gap-2">
                <button onClick={() => setOpenId(openId === s.id ? null : s.id)} className="flex-1 text-left">
                  <span className="block">
                    {new Date(s.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                  {s.label && <span className="block text-xs text-zinc-500">{s.label}</span>}
                </button>
                <span className="text-zinc-400">{s.count} séries</span>
                <button onClick={() => duplicate(s)} className="text-xs text-apex">Dupliquer</button>
                <ConfirmButton onConfirm={() => remove(s.id)} message="Supprimer cette séance et toutes ses séries ?" />
              </div>
              {openId === s.id && <SessionDetail session={s} />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
