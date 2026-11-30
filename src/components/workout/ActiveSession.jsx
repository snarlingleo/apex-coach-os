import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { beep, vibrate, keepAwake, releaseAwake } from '../../utils/audioTimer';
import { warmupSets, suggestNext } from '../../utils/progression';

const REST = 90;
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ActiveSession({ sessionId, onFinish }) {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const sets = useLiveQuery(() => db.sets.where('sessionId').equals(sessionId).toArray(), [sessionId]);
  const [exId, setExId] = useState('');
  const [weight, setWeight] = useState(20);
  const [reps, setReps] = useState(8);
  const [left, setLeft] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    keepAwake();
    return () => {
      releaseAwake();
      clearInterval(timer.current);
    };
  }, []);

  // À chaque choix d'exercice : cherche la dernière séance (hors échauffement) et propose une charge
  useEffect(() => {
    if (!exId) { setSuggestion(null); return; }
    (async () => {
      const all = await db.sets.where('exerciseId').equals(Number(exId)).toArray();
      const work = all.filter((s) => s.sessionId !== sessionId && !s.warmup);
      if (work.length === 0) { setSuggestion(null); return; }
      const lastSession = Math.max(...work.map((s) => s.sessionId));
      const s = suggestNext(work.filter((x) => x.sessionId === lastSession));
      setSuggestion(s);
      if (s) { setWeight(s.weight); setReps(s.reps); }
    })();
  }, [exId, sessionId]);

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
    await db.sets.add({ sessionId, exerciseId: Number(exId), weight, reps, date: Date.now() });
    startRest();
  }

  async function addWarmup() {
    if (!exId) return;
    const list = warmupSets(weight);
    for (const w of list) {
      await db.sets.add({ sessionId, exerciseId: Number(exId), weight: w.weight, reps: w.reps, warmup: true, date: Date.now() });
    }
  }

  const nameOf = (id) => exercises?.find((e) => e.id === id)?.name || '?';
  const preview = warmupSets(weight);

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

        {suggestion && (
          <p className="text-xs text-apex">
            Suggestion : {suggestion.weight} kg × {suggestion.reps}. {suggestion.note}
          </p>
        )}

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

        {exId && preview.length > 0 && (
          <div className="text-xs text-zinc-400">
            Échauffement : {preview.map((w) => `${w.weight}×${w.reps}`).join(' · ')}
            <button onClick={addWarmup} className="ml-2 px-2 py-1 rounded border border-line text-white">
              Enregistrer
            </button>
          </div>
        )}

        <button onClick={addSet} disabled={!exId} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
          Valider la série
        </button>
        {left > 0 && <p className="text-center text-3xl font-black text-apex">Repos : {left} s</p>}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Séries de la séance ({sets?.length || 0})</p>
        <ul className="space-y-1 text-sm">
          {sets?.map((s) => (
            <li key={s.id} className="flex justify-between">
              <span>{nameOf(s.exerciseId)}{s.warmup ? ' (échauffement)' : ''}</span>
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
