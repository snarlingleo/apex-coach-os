import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { getGoals, saveGoals } from '../../utils/goals';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const num = (v) => Number(String(v).replace(',', '.'));

function Bar({ pct }) {
  return (
    <div className="h-2 bg-black rounded-full overflow-hidden my-1">
      <div className="h-full bg-apex" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export default function GoalsCard({ profile, weights }) {
  const [goals, setGoals] = useState(getGoals());
  const [wTarget, setWTarget] = useState(goals.weight ? String(goals.weight.target) : '');
  const [exId, setExId] = useState(goals.load ? String(goals.load.exerciseId) : '');
  const [lTarget, setLTarget] = useState(goals.load ? String(goals.load.target) : '');
  const [msg, setMsg] = useState('');

  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const best = useLiveQuery(async () => {
    if (!goals.load) return 0;
    const all = await db.sets.where('exerciseId').equals(goals.load.exerciseId).toArray();
    const w = all.filter((s) => !s.warmup).map((s) => s.weight);
    return w.length ? Math.max(...w) : 0;
  }, [goals.load?.exerciseId]);

  const current = weights.length ? weights[weights.length - 1].kg : profile.weight;

  const update = (next) => {
    setGoals(next);
    saveGoals(next);
  };

  function setWeightGoal() {
    const t = num(wTarget);
    if (!isFinite(t) || t < 30 || t > 250) {
      setMsg('Poids cible : entre 30 et 250 kg.');
      return;
    }
    update({ ...goals, weight: { target: t, start: current } });
    setMsg('Objectif de poids enregistré.');
  }

  function setLoadGoal() {
    const t = num(lTarget);
    if (!exId || !isFinite(t) || t <= 0 || t > 1000) {
      setMsg('Choisissez un exercice et une charge cible valide.');
      return;
    }
    update({ ...goals, load: { exerciseId: Number(exId), target: t } });
    setMsg('Objectif de charge enregistré.');
  }

  const removeGoal = (k) => {
    const next = { ...goals };
    delete next[k];
    update(next);
    if (k === 'weight') setWTarget('');
    else { setExId(''); setLTarget(''); }
  };

  const g = goals.weight;
  let wPct = 0;
  if (g) {
    wPct = g.start === g.target ? 100 : ((current - g.start) / (g.target - g.start)) * 100;
  }
  const exName = goals.load ? exercises?.find((e) => e.id === goals.load.exerciseId)?.name : '';

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-4">
      <p className="text-sm text-zinc-400">Objectifs</p>

      <div className="space-y-2">
        <p className="text-sm font-bold">Poids cible</p>
        {g && (
          <>
            <div className="flex justify-between text-xs text-zinc-400">
              <span>Départ {g.start} kg → cible {g.target} kg</span>
              <span>Actuel : {current} kg</span>
            </div>
            <Bar pct={wPct} />
            <p className="text-xs text-apex">
              {wPct >= 100 ? 'Objectif atteint.' : `${Math.round(Math.max(0, wPct))} % · reste ${Math.abs(g.target - current).toFixed(1)} kg`}
            </p>
          </>
        )}
        <div className="flex gap-2">
          <input className={input} inputMode="decimal" placeholder="Poids cible (kg)" value={wTarget} onChange={(e) => setWTarget(e.target.value)} />
          <button onClick={setWeightGoal} className="px-3 rounded-lg border border-apex text-apex font-bold">OK</button>
          {g && <button onClick={() => removeGoal('weight')} className="px-3 rounded-lg border border-line text-red-400">✕</button>}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold">Charge cible</p>
        {goals.load && (
          <>
            <div className="flex justify-between text-xs text-zinc-400">
              <span>{exName}</span>
              <span>{best || 0} / {goals.load.target} kg</span>
            </div>
            <Bar pct={((best || 0) / goals.load.target) * 100} />
            <p className="text-xs text-apex">
              {(best || 0) >= goals.load.target ? 'Objectif atteint.' : `${Math.round(((best || 0) / goals.load.target) * 100)} %`}
            </p>
          </>
        )}
        <select className={input} value={exId} onChange={(e) => setExId(e.target.value)}>
          <option value="">Choisir un exercice</option>
          {exercises?.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <div className="flex gap-2">
          <input className={input} inputMode="decimal" placeholder="Charge cible (kg)" value={lTarget} onChange={(e) => setLTarget(e.target.value)} />
          <button onClick={setLoadGoal} className="px-3 rounded-lg border border-apex text-apex font-bold">OK</button>
          {goals.load && <button onClick={() => removeGoal('load')} className="px-3 rounded-lg border border-line text-red-400">✕</button>}
        </div>
      </div>

      {msg && <p className="text-xs text-apex">{msg}</p>}
    </section>
  );
}
