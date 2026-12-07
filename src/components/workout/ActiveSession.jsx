import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { beep, vibrate, keepAwake, releaseAwake } from '../../utils/audioTimer';
import { warmupSets, suggestNext, isBodyweight, est1RM, getRestDefault, getEffortMode, effortLabel } from '../../utils/progression';
import NumField from '../ui/NumField';
import ConfirmButton from '../ui/ConfirmButton';
import { askNotify, notifyState, notifyRestEnd } from '../../utils/restNotify';
import ExerciseMemo from './ExerciseMemo';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const stepBtn = 'w-14 h-14 rounded-xl border border-line text-2xl font-black';

const TYPES = [
  ['normal', 'Normale'],
  ['drop', 'Dégressive'],
  ['fail', 'À l’échec']
];
const TYPE_LABEL = { drop: 'dégressive', fail: 'échec' };

const fmtClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

const toNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

function Stepper({ label, value, step, onChange, decimals = false }) {
  const set = (v) => onChange(Math.max(0, Math.round(v * 10) / 10));
  return (
    <div className="flex-1">
      <label className="text-xs text-zinc-500">{label}</label>
      <div className="flex items-center gap-2 mt-1">
        <button type="button" className={stepBtn} onClick={() => set(value - step)} aria-label={`Diminuer ${label}`}>−</button>
        <input
          type="number"
          inputMode={decimals ? 'decimal' : 'numeric'}
          step={step}
          className="w-full min-w-0 bg-black border border-line rounded-lg p-2 text-white text-center text-2xl font-black"
          value={value}
          onChange={(e) => onChange(toNum(e.target.value))}
        />
        <button type="button" className={stepBtn} onClick={() => set(value + step)} aria-label={`Augmenter ${label}`}>+</button>
      </div>
    </div>
  );
}

export default function ActiveSession({ sessionId, onFinish }) {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const session = useLiveQuery(() => db.sessions.get(sessionId), [sessionId]);
  const sets = useLiveQuery(() => db.sets.where('sessionId').equals(sessionId).toArray(), [sessionId]);

  const [exId, setExId] = useState('');
  const [weight, setWeight] = useState(20);
  const [reps, setReps] = useState(8);
  const [rpe, setRpe] = useState('');
  const [type, setType] = useState('normal');
  const [note, setNote] = useState('');
  const [sNote, setSNote] = useState('');
  const [left, setLeft] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const [lastSets, setLastSets] = useState([]);
  const [prMsg, setPrMsg] = useState('');
  const [now, setNow] = useState(Date.now());
  const [flash, setFlash] = useState(false);
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState({ weight: 0, reps: 0, rpe: '' });
  const [pair, setPair] = useState(null); // [idA, idB] en superset
  const [showSwap, setShowSwap] = useState(false);
  const [mode, setMode] = useState(getEffortMode());
  const timer = useRef(null);
  const endAt = useRef(0);
  const lastBeep = useRef(0);
  const autoPicked = useRef(false);

  const ex = exercises?.find((e) => e.id === Number(exId));
  const bw = isBodyweight(ex);
  const restSec = ex?.rest || getRestDefault();
  const plan = session?.plan || [];
  const nameOf = (id) => exercises?.find((e) => e.id === id)?.name || '?';
  const doneOf = (id) => sets?.filter((s) => s.exerciseId === id && !s.warmup).length || 0;
  const planItem = plan.find((p) => p.exerciseId === Number(exId));

  // Dernière série connue de cet exercice : cette séance d'abord, sinon la séance précédente
  const mineNow = (sets || [])
    .filter((s) => s.exerciseId === ex?.id && !s.warmup)
    .sort((a, b) => a.date - b.date);
  const lastOfEx = ex ? mineNow[mineNow.length - 1] || lastSets[lastSets.length - 1] || null : null;

  // Écran allumé : à redemander quand l'application redevient visible (iOS le libère en arrière-plan)
  useEffect(() => {
    keepAwake();
    const onVis = () => {
      if (document.visibilityState === 'visible') keepAwake();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      releaseAwake();
      clearInterval(timer.current);
    };
  }, []);

  // Horloge de la séance
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (session) setSNote(session.note || '');
  }, [session?.id]);

  // Ouvre automatiquement le premier exercice non terminé du programme
  useEffect(() => {
    if (autoPicked.current || !session || !sets) return;
    autoPicked.current = true;
    if (!session.plan?.length) return;
    const next = session.plan.find((p) => doneOf(p.exerciseId) < p.sets) || session.plan[0];
    setExId(String(next.exerciseId));
  }, [session?.id, sets !== undefined]);

  // À chaque choix d'exercice : suggestion et dernière performance
  useEffect(() => {
    if (!exId || !exercises) {
      setSuggestion(null);
      setLastSets([]);
      return;
    }
    const current = exercises.find((e) => e.id === Number(exId));
    (async () => {
      const all = await db.sets.where('exerciseId').equals(Number(exId)).toArray();
      const work = all.filter((s) => s.sessionId !== sessionId && !s.warmup);
      if (work.length === 0) {
        setSuggestion(null);
        setLastSets([]);
        if (isBodyweight(current)) setWeight(0);
        return;
      }
      const lastSession = Math.max(...work.map((s) => s.sessionId));
      const last = work.filter((x) => x.sessionId === lastSession).sort((a, b) => a.date - b.date);
      setLastSets(last);
      const s = suggestNext(last, isBodyweight(current), current?.equipment);
      setSuggestion(s);
      if (s) {
        const target = session?.plan?.find((p) => p.exerciseId === Number(exId))?.weight;
        setWeight(target ?? s.weight);
        setReps(s.reps);
      }
    })();
  }, [exId, sessionId, exercises?.length]);

  function pick(id) {
    setPrMsg('');
    setType('normal');
    setShowSwap(false);
    if (pair && !pair.includes(Number(id))) setPair(null);
    setExId(String(id));
  }

  function tick() {
    const rem = Math.ceil((endAt.current - Date.now()) / 1000);
    if (rem <= 0) {
      clearInterval(timer.current);
      setLeft(0);
      beep(1000, 400);
      vibrate();
      return;
    }
    setLeft(rem);
    if (rem <= 3 && lastBeep.current !== rem) {
      lastBeep.current = rem;
      beep(660, 80);
    }
  }

  function startRest(sec) {
    clearInterval(timer.current);
    lastBeep.current = 0;
    endAt.current = Date.now() + sec * 1000;
    setLeft(sec);
    timer.current = setInterval(tick, 250);
  }

  function addRest(sec) {
    if (left > 0) {
      endAt.current += sec * 1000;
      tick();
    }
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
      type,
      note: note.trim() || null,
      date: Date.now()
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 250);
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
    const inPair = pair && pair.includes(ex.id);
    if (type === 'drop') {
      // Une dégressive s'enchaîne sans repos : on garde le type pour la série suivante
      setWeight(Math.max(0, Math.round((weight * 0.8) / 2.5) * 2.5));
    } else if (inPair && ex.id === pair[0]) {
      // Superset : pas de repos, on passe au partenaire
      setType('normal');
      setExId(String(pair[1]));
    } else {
      setType('normal');
      startRest(restSec);
      if (inPair) setExId(String(pair[0])); // fin du tour : retour au premier exercice
    }

    // Exercice terminé : on passe au suivant du programme (hors superset)
    if (!inPair && planItem && doneOf(ex.id) + 1 >= planItem.sets && type !== 'drop') {
      const next = plan.find((p) => p.exerciseId !== ex.id && doneOf(p.exerciseId) < p.sets);
      if (next) setExId(String(next.exerciseId));
    }
  }

  function repeatLast() {
    if (!lastOfEx) return;
    setWeight(lastOfEx.weight ?? 0);
    setReps(lastOfEx.reps ?? 0);
    setRpe(lastOfEx.rpe ? String(lastOfEx.rpe) : '');
  }

  async function movePlan(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= plan.length) return;
    const next = [...plan];
    [next[i], next[j]] = [next[j], next[i]];
    await db.sessions.update(sessionId, { plan: next });
  }

  function changeMode(m) {
    localStorage.setItem('effortMode', m);
    setMode(m);
  }

  async function swapTo(newId) {
    if (!ex || !newId) return;
    const inPlan = session?.plan?.some((p) => p.exerciseId === ex.id);
    const alreadyThere = session?.plan?.some((p) => p.exerciseId === newId);
    if (inPlan && !alreadyThere) {
      const newPlan = session.plan.map((p) => {
        if (p.exerciseId !== ex.id) return p;
        const { weight: _w, ...rest } = p; // la charge cible de l'ancien exercice ne s'applique plus
        return { ...rest, exerciseId: newId };
      });
      await db.sessions.update(sessionId, { plan: newPlan });
    }
    pick(newId);
  }

  async function addWarmup() {
    if (!ex) return;
    for (const w of warmupSets(weight)) {
      await db.sets.add({ sessionId, exerciseId: ex.id, weight: w.weight, reps: w.reps, warmup: true, date: Date.now() });
    }
  }

  function startEdit(s) {
    setEditId(s.id);
    setEdit({ weight: s.weight ?? 0, reps: s.reps ?? 0, rpe: s.rpe ? String(s.rpe) : '' });
  }

  async function saveEdit() {
    await db.sets.update(editId, {
      weight: toNum(edit.weight),
      reps: toNum(edit.reps),
      rpe: edit.rpe ? Number(edit.rpe) : null
    });
    setEditId(null);
  }

  // Échauffement proposé uniquement pour les exercices à la barre
  const preview = bw || ex?.equipment !== 'Barre' ? [] : warmupSets(weight);
  const work = (sets || []).filter((s) => !s.warmup);
  const volume = Math.round(work.reduce((a, s) => a + (s.weight || 0) * (s.reps || 0), 0));
  const elapsed = session ? now - session.date : 0;
  const setNo = ex ? doneOf(ex.id) + 1 : 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-apex">Séance en cours</h1>
        {session?.label && <p className="text-sm text-zinc-400">{session.label}</p>}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-card border border-line rounded-xl p-2">
          <p className="text-xl font-black">{fmtClock(elapsed)}</p>
          <p className="text-xs text-zinc-500">Durée</p>
        </div>
        <div className="bg-card border border-line rounded-xl p-2">
          <p className="text-xl font-black">{work.length}</p>
          <p className="text-xs text-zinc-500">Séries</p>
        </div>
        <div className="bg-card border border-line rounded-xl p-2">
          <p className="text-xl font-black">{volume}</p>
          <p className="text-xs text-zinc-500">Volume (kg)</p>
        </div>
      </div>

      {left > 0 && (
        <div className="sticky top-2 z-40 bg-card border border-apex rounded-xl p-3 flex items-center justify-between gap-3" role="timer" aria-live="off">
          <div>
            <p className="text-xs text-zinc-400">Repos</p>
            <p className="text-4xl font-black text-apex">{left} s</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => addRest(15)} className="px-4 rounded-xl border border-line font-bold">+15 s</button>
            <button onClick={skipRest} className="px-4 rounded-xl border border-line">Passer</button>
          </div>
        </div>
      )}

      {plan.length > 0 && (
        <section className="bg-card border border-line rounded-xl p-4">
          <p className="text-sm text-zinc-400 mb-2">Programme de la séance</p>
          <ul className="space-y-1">
            {plan.map((p, i) => {
              const done = doneOf(p.exerciseId);
              const ok = done >= p.sets;
              return (
                <li key={p.exerciseId} className="flex gap-1">
                  <button
                    onClick={() => pick(p.exerciseId)}
                    className={`flex-1 flex justify-between text-sm p-2 rounded-lg border ${
                      Number(exId) === p.exerciseId ? 'border-apex' : 'border-line'
                    }`}
                  >
                    <span className={ok ? 'line-through text-zinc-500' : ''}>{nameOf(p.exerciseId)}</span>
                    <span className={ok ? 'text-apex' : 'text-zinc-400'}>{done}/{p.sets}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => movePlan(i, -1)}
                    disabled={i === 0}
                    aria-label={`Monter ${nameOf(p.exerciseId)}`}
                    className="px-2 rounded-lg border border-line text-zinc-400 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => movePlan(i, 1)}
                    disabled={i === plan.length - 1}
                    aria-label={`Descendre ${nameOf(p.exerciseId)}`}
                    className="px-2 rounded-lg border border-line text-zinc-400 disabled:opacity-30"
                  >
                    ↓
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="bg-card border border-apex rounded-xl p-4 space-y-4">
        <select className={input} value={exId} onChange={(e) => pick(e.target.value)} aria-label="Exercice">
          <option value="">Choisir un exercice</option>
          {exercises?.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>

        {ex && (
          <div>
            <h2 className="text-2xl font-black">{ex.name}</h2>
            <p className="text-sm text-zinc-400">
              Série {setNo}{planItem ? ` sur ${planItem.sets}` : ''} · {ex.muscle}
            </p>
            {lastSets.length > 0 && (
              <p className="text-xs text-zinc-500 mt-1">
                La dernière fois : {lastSets.map((s) => (bw && !s.weight ? `${s.reps} rép.` : `${s.weight} kg × ${s.reps}`)).join(' · ')}
              </p>
            )}
            {suggestion && (
              <p className="text-xs text-apex mt-1">
                Suggestion : {bw ? '' : `${suggestion.weight} kg × `}{suggestion.reps}{bw ? ' répétitions' : ''}. {suggestion.note}
              </p>
            )}
          </div>
        )}
        {ex && <ExerciseMemo ex={ex} />}
        {ex && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <select
                className={input}
                aria-label="Superset avec"
                value={pair ? String(pair[0] === ex.id ? pair[1] : pair[0]) : ''}
                onChange={(e) => setPair(e.target.value ? [ex.id, Number(e.target.value)] : null)}
              >
                <option value="">Superset : aucun</option>
                {exercises?.filter((e) => e.id !== ex.id).map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowSwap(!showSwap)}
                className="px-3 rounded-lg border border-line text-sm whitespace-nowrap"
              >
                Remplacer
              </button>
            </div>
            {pair && (
              <p className="text-xs text-apex">
                Superset : {nameOf(pair)} + {nameOf(pair)}. Le repos démarre après le second exercice.
              </p>
            )}
            {showSwap && (
              <ul className="space-y-1">
                {exercises
                  ?.filter((e) => e.id !== ex.id && e.muscle === ex.muscle)
                  .sort((a, b) => Number(b.equipment === ex.equipment) - Number(a.equipment === ex.equipment))
                  .map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => swapTo(e.id)}
                        className="w-full flex justify-between text-sm p-2 rounded-lg border border-line"
                      >
                        <span>{e.name}</span>
                        <span className="text-zinc-500">{e.equipment}</span>
                      </button>
                    </li>
                  ))}
                {exercises?.filter((e) => e.id !== ex.id && e.muscle === ex.muscle).length === 0 && (
                  <li className="text-xs text-zinc-500">Aucun autre exercice pour ce muscle.</li>
                )}
              </ul>
            )}
          </div>
        )}

        <div className="flex gap-2" role="group" aria-label="Type de série">
          {TYPES.map(([k, text]) => (
            <button
              key={k}
              type="button"
              onClick={() => setType(k)}
              aria-pressed={type === k}
              className={`flex-1 py-2 rounded-lg border text-sm ${type === k ? 'border-apex text-apex font-bold' : 'border-line text-zinc-400'}`}
            >
              {text}
            </button>
          ))}
        </div>
        {type === 'drop' && (
          <p className="text-xs text-zinc-500">Dégressive : après validation, la charge baisse de 20 % et le repos ne démarre pas.</p>
        )}

        {lastOfEx && (
          <button
            type="button"
            onClick={repeatLast}
            className="w-full py-2 rounded-lg border border-line text-sm text-zinc-300"
          >
            Comme la dernière série :{' '}
            <b>{bw && !lastOfEx.weight ? `${lastOfEx.reps} rép.` : `${lastOfEx.weight} kg × ${lastOfEx.reps}`}</b>
          </button>
        )}

        <div className="flex gap-3">
          <Stepper label={bw ? 'Charge ajoutée (kg)' : 'Charge (kg)'} value={weight} step={2.5} decimals onChange={setWeight} />
          <Stepper label="Répétitions" value={reps} step={1} onChange={setReps} />
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-zinc-500 flex justify-between">
              <span>{mode === 'rir' ? 'RIR (reps en réserve)' : 'RPE (effort)'}</span>
              <span>
                <button type="button" onClick={() => changeMode('rpe')} className={mode === 'rpe' ? 'text-apex font-bold' : ''}>RPE</button>
                {' / '}
                <button type="button" onClick={() => changeMode('rir')} className={mode === 'rir' ? 'text-apex font-bold' : ''}>RIR</button>
              </span>
            </label>
            <select className={input} value={rpe} onChange={(e) => setRpe(e.target.value)}>
              <option value="">—</option>
              {[6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{effortLabel(n, mode)}</option>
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

        <button onClick={addSet} disabled={!ex} className={`w-full p-4 text-white font-black text-lg disabled:opacity-40 transition-colors ${flash ? 'bg-green-500' : 'bg-apex'}`}>
          {flash ? '✓ Enregistrée' : '✓ Valider la série'}
        </button>

        {prMsg && <p className="text-sm font-bold text-apex text-center">🏆 {prMsg}</p>}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Séries de la séance ({sets?.length || 0})</p>
        <ul className="space-y-2 text-sm">
          {sets?.map((s) =>
            editId === s.id ? (
              <li key={s.id} className="border border-apex rounded-lg p-2 space-y-2">
                <p className="text-xs text-zinc-400">{nameOf(s.exerciseId)}</p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="2.5"
                    aria-label="Charge"
                    className={input}
                    value={edit.weight}
                    onChange={(e) => setEdit({ ...edit, weight: e.target.value })}
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label="Répétitions"
                    className={input}
                    value={edit.reps}
                    onChange={(e) => setEdit({ ...edit, reps: e.target.value })}
                  />
                  <select
                    aria-label="Effort"
                    className={input}
                    value={edit.rpe}
                    onChange={(e) => setEdit({ ...edit, rpe: e.target.value })}
                  >
                    <option value="">{mode === 'rir' ? 'RIR' : 'RPE'}</option>
                    {[6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>{effortLabel(n, mode)}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 p-2 rounded-lg bg-apex text-white font-bold">Enregistrer</button>
                  <button onClick={() => setEditId(null)} className="flex-1 p-2 rounded-lg border border-line">Annuler</button>
                </div>
              </li>
            ) : (
              <li key={s.id} className="flex justify-between items-center gap-2">
                <span className="flex-1">
                  {nameOf(s.exerciseId)}
                  {s.warmup ? ' (échauffement)' : ''}
                  {TYPE_LABEL[s.type] ? ` (${TYPE_LABEL[s.type]})` : ''}
                  {s.note && <span className="text-zinc-500"> — {s.note}</span>}
                </span>
                <span className="text-zinc-400">
                  {s.weight} kg × {s.reps}{s.rpe ? ` · ${effortLabel(s.rpe, mode)}` : ''}
                </span>
                <button onClick={() => startEdit(s)} className="px-2 text-zinc-400" aria-label="Modifier la série">✎</button>
                <ConfirmButton onConfirm={() => db.sets.delete(s.id)} message="Supprimer cette série ?" label="✕" />
              </li>
            )
          )}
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

      <button onClick={onFinish} className="w-full p-3 rounded-full border border-line text-white">
        Terminer la séance
      </button>
    </div>
  );
}
