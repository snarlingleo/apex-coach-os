import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { beep, vibrate, keepAwake, releaseAwake } from '../../utils/audioTimer';

const REST = 90;
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ActiveSession({ sessionId, onFinish }) {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const sets = useLiveQuery(() => db.sets.where('sessionId').equals(sessionId).toArray(), [sessionId]);
  const [exId, setExId] = useState('');
  const [weight, setWeight] = useState(20);
  const [reps, setReps] = useState(8);
  const [left, setLeft] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    keepAwake();
    return () => {
      releaseAwake();
      clearInterval(timer.current);
    };
  }, []);

  function startRest() {
    clearInterval(timer.current);
    setLeft(REST);
    timer.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(timer.current);
          beep(1000, 400);
          vibrate();
          return 0;
        }
        if (l <= 4) beep(660, 80);
        return l - 1;
      });
    }, 1000);
  }

  async function addSet() {
    if (!exId) return;
    await db.sets.add({
      sessionId,
      exerciseId: Number(exId),
      weight,
      reps,
      date: Date.now()
    });
    startRest();
  }

  const nameOf = (id) => exercises?.find((e) => e.id === id)?.name || '?';

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Séance en cours</h1>

      <section className="bg-card border border-line rounded-xl p-4 space-y-3">
        <select className={input} value={exId} onChange={(e) => setExId(e.target.value)}>
          <option value="">Choisir un exercice</option>
          {exercises?.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-zinc-500">Charge (kg)</label>
            <input type="number" step="0.5" className={input} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
          </div>
          <div className="flex-1">
            <label className="text-xs text-zinc-500">Répétitions</label>
            <input type="number" className={input} value={reps} onChange={(e) => setReps(Number(e.target.value))} />
          </div>
        </div>
        <button onClick={addSet} disabled={!exId} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
          Valider la série
        </button>
        {left > 0 && (
          <p className="text-center text-3xl font-black text-apex">Repos : {left} s</p>
        )}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Séries de la séance ({sets?.length || 0})</p>
        <ul className="space-y-1 text-sm">
          {sets?.map((s) => (
            <li key={s.id} className="flex justify-between">
              <span>{nameOf(s.exerciseId)}</span>
              <span className="text-zinc-400">{s.weight} kg × {s.reps}</span>
            </li>
          ))}
        </ul>
      </section>

      <button onClick={onFinish} className="w-full p-3 rounded-lg border border-line text-white">
        Terminer la séance
      </button>
    </div>
  );
}
