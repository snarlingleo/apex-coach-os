import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { beep, vibrate, keepAwake, releaseAwake } from '../../utils/audioTimer';
import { warmupSets, suggestNext, isBodyweight, est1RM, getRestDefault } from '../../utils/progression';
import NumField from '../ui/NumField';
import ConfirmButton from '../ui/ConfirmButton';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ActiveSession({ sessionId, onFinish }) {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const session = useLiveQuery(() => db.sessions.get(sessionId), [sessionId]);
  const sets = useLiveQuery(() => db.sets.where('sessionId').equals(sessionId).toArray(), [sessionId]);

  const [exId, setExId] = useState('');
  const [weight, setWeight] = useState(20);
  const [reps, setReps] = useState(8);
  const [rpe, setRpe] = useState('');
  const [note, setNote] = useState('');
  const [sNote, setSNote] = useState('');
  const [left, setLeft] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const [prMsg, setPrMsg] = useState('');
  const timer = useRef(null);

  const ex = exercises?.find((e) => e.id === Number(exId));
  const bw = isBodyweight(ex);
  const restSec = ex?.rest || getRestDefault();

  useEffect(() => {
    keepAwake();
    return () => {
      releaseAwake();
      clearInterval(timer.current);
    };
  }, []);

  useEffect(() => {
    if (session) setSNote(session.note || '');
  }, [session?.id]);

  // À chaque choix d'exercice : suggestion à partir de la dernière séance
  useEffect(() => {
    setPrMsg('');
    if (!exId || !exercises) { setSuggestion(null); return; }
    const current = exercises.find((e) => e.id === Number(exId));
    (async () => {
      const all = await db.sets.where('exerciseId').equals(Number(exId)).toArray();
      const work = all.filter((s) => s.sessionId !== sessionId && !s.warmup);
      if (work.length === 0) {
        setSuggestion(null);
        if (isBodyweight(current)) setWeight(0);
        return;
      }
      const lastSession = Math.max(...work.map((s) => s.sessionId));
      const s = suggestNext(work.filter((x) => x.sessionId === lastSession), isBodyweight(current));
      setSuggestion(s);
      if (s) { setWeight(s.weight); setReps(s.reps); }
    })();
  }, [exId, sessionId, exercises?.length]);

  function startRest(sec) {
    clearInterval(timer.current);
    setLeft(sec);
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

  function skipRest() {
    clearInterval(timer.current);
    setLeft(0);
  }

  async function addSet() {
    if (!ex) return;
    const prev = (await db.sets.where('exerciseId').equals(ex.id).toArray()).filter((s) => !s.warmup);
    await db.sets.add({
      sessionId,
      exerciseId: ex.id,
      weight,
      reps,
      rpe: rpe ? Number(rpe) : null,
      note: note.trim() || null,
      date: Date.now()
    });
    if (prev.length) {
      const score = (s) => (bw ? s.reps : est1RM(s.weight, s.reps));
      const best = Math.max(...prev.map(score));
      const cur = score({ weight, reps });
      if (cur > best) {
        setPrMsg(
          bw
            ? `Record personnel sur ${ex.name} : ${reps} répétitions !`
            : `Record personnel sur ${ex.name} : 1RM estimé ${cur} kg !`
        );
        vibrate([100, 50, 100, 50, 300]);
      } else {
        setPrMsg('');
      }
    }
    setNote('');
    startRest(restSec);
  }

  async function addWarmup() {
    if (!ex) return;
    for (const w of warmupSets(weight)) {
      await db.sets.add({ sessionId, exerciseId: ex.id, weight: w.weight, reps: w.reps, warmup: true, date: Date.now() });
    }
  }

  const nameOf = (id) => exercises?.find((e) => e.id === id)?.name || '?';
  const preview = bw ? [] : warmupSets(weight);
  const plan = session?.plan || [];
  const doneOf = (id) => sets?.filter((s) => s.exerciseId === id && !s.warmup).length || 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Séance en cours</h1>
      {session?.label && <p className="text-sm text-zinc-400 -mt-3">{session.label}</p>}

      {plan.length > 0 && (
        <section className="bg-card border border-line rounded-xl p-4">
          <p className="text-sm text-zinc-400 mb-2">Programme de la séance</p>
          <ul className="space-y-1">
            {plan.map((p) => {
              const done = doneOf(p.exerciseId);
              const ok = done >= p.sets;
              return (
                <li key={p.exerciseId}>
                  <button
                    onClick={() => setExId(String(p.exerciseId))}
                    className={`w-full flex justify-between text-sm p-2 rounded-lg border ${
                      Number(exId) === p.exerciseId ? 'border-apex' : 'border-line'
                    }`}
                  >
                    <span className={ok ? 'line-through text-zinc-500' : ''}>{nameOf(p.exerciseId)}</span>
                    <span className={ok ? 'text-apex' : 'text-zinc-400'}>{done}/{p.sets}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="bg-card border border-line rounded-xl p-4 space-y-3">
        <select className={input} value={exId} onChange={(e) => setExId(e.target.value)}>
          <option value="">Choisir un exercice</option>
          {exercises?.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>

        {suggestion && (
          <p className="text-xs text-apex">
            Suggestion : {bw ? '' : `${suggestion.weight} kg × `}{suggestion.reps}{bw ? ' répétitions' : ''}. {suggestion.note}
          </p>
        )}

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-zinc-500">{bw ? 'Charge ajoutée (kg)' : 'Charge (kg)'}</label>
            <input type="number" step="0.5" className={input} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
          </div>
          <div className="flex-1">
            <label className="text-xs text-zinc-500">Répétitions</label>
            <input type="number" className={input} value={reps} onChange={(e) => setReps(Number(e.target.value))} />
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-zinc-500">RPE (effort, 6 à 10)</label>
            <select className={input} value={rpe} onChange={(e) => setRpe(e.target.value)}>
              <option value="">—</option>
              {[6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-zinc-500">Repos (s) pour cet exercice</label>
            {ex ? (
              <NumField className={input} value={restSec} min={15} max={600} onCommit={(v) => db.exercises.update(ex.id, { rest: v })} />
            ) : (
              <input className={input} disabled value={getRestDefault()} readOnly />
            )}
          </div>
        </div>

        <input className={input} placeholder="Note sur cette série (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />

        {ex && preview.length > 0 && (
          <div className="text-xs text-zinc-400">
            Échauffement : {preview.map((w) => `${w.weight}×${w.reps}`).join(' · ')}
            <button onClick={addWarmup} className="ml-2 px-2 py-1 rounded border border-line text-white">
              Enregistrer
            </button>
          </div>
        )}

        <button onClick={addSet} disabled={!ex} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
          Valider la série
        </button>

        {prMsg && <p className="text-sm font-bold text-apex text-center">{prMsg}</p>}

        {left > 0 && (
          <div className="text-center">
            <p className="text-3xl font-black text-apex">Repos : {left} s</p>
            <button onClick={skipRest} className="text-xs text-zinc-400 mt-1">Passer le repos</button>
          </div>
        )}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Séries de la séance ({sets?.length || 0})</p>
        <ul className="space-y-1 text-sm">
          {sets?.map((s) => (
            <li key={s.id} className="flex justify-between items-center gap-2">
              <span className="flex-1">
                {nameOf(s.exerciseId)}{s.warmup ? ' (échauffement)' : ''}
                {s.note && <span className="text-zinc-500"> — {s.note}</span>}
              </span>
              <span className="text-zinc-400">
                {s.weight} kg × {s.reps}{s.rpe ? ` · RPE ${s.rpe}` : ''}
              </span>
              <ConfirmButton onConfirm={() => db.sets.delete(s.id)} message="Supprimer cette série ?" label="✕" />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <label className="text-sm text-zinc-400">Note de la séance</label>
        <textarea
          rows="2"
          className={input}
          value={sNote}
          onChange={(e) => setSNote(e.target.value)}
          onBlur={() => db.sessions.update(sessionId, { note: sNote })}
          placeholder="Ressenti, fatigue, douleurs…"
        />
      </section>

      <button onClick={onFinish} className="w-full p-3 rounded-lg border border-line text-white">
        Terminer la séance
      </button>
    </div>
  );
}
