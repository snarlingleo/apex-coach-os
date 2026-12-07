import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { db } from '../../db/database';
import { dayKey } from '../../utils/dateUtils';
import { est1RM, isBodyweight, detectPlateau } from '../../utils/progression';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

const METRICS = [
  ['load', 'Charge max'],
  ['1rm', '1RM estimé'],
  ['volume', 'Volume']
];

export default function LoadChart() {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const [exId, setExId] = useState('');
  const [metric, setMetric] = useState('1rm');

  const ex = exercises?.find((e) => e.id === Number(exId));
  const bw = isBodyweight(ex);
  // Poids du corps : la charge est nulle, on suit les répétitions
  const effective = bw ? 'reps' : metric;

  const data = useLiveQuery(async () => {
    if (!exId) return [];
    const all = await db.sets.where('exerciseId').equals(Number(exId)).toArray();
    const sets = all.filter((s) => !s.warmup);
    const byDay = {};
    for (const s of sets) {
      const d = dayKey(new Date(s.date));
      let v;
      if (effective === 'reps') v = s.reps || 0;
      else if (effective === 'load') v = s.weight || 0;
      else if (effective === '1rm') v = est1RM(s.weight || 0, s.reps || 0);
      else v = (s.weight || 0) * (s.reps || 0);
      byDay[d] = effective === 'volume' ? (byDay[d] || 0) + v : Math.max(byDay[d] || 0, v);
    }
    return Object.entries(byDay)
      .map(([date, value]) => ({ date, value: Math.round(value * 10) / 10 }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [exId, effective]);

  const unit = effective === 'reps' ? 'rép.' : 'kg';
  const title = bw ? 'Répétitions' : METRICS.find((m) => m[0] === metric)?.[1];
  const enough = data && data.length >= 2;
  const first = enough ? data[0].value : 0;
  const last = enough ? data[data.length - 1].value : 0;
  const diff = Math.round((last - first) * 10) / 10;
  const plateau = enough && detectPlateau(data.map((d) => d.value));

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Progression par exercice</p>
      <select className={input} value={exId} onChange={(e) => setExId(e.target.value)} aria-label="Exercice">
        <option value="">Choisir un exercice</option>
        {exercises?.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>

      {exId && !bw && (
        <div className="flex gap-2" role="group" aria-label="Mesure">
          {METRICS.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setMetric(k)}
              aria-pressed={metric === k}
              className={`flex-1 py-2 rounded-lg border text-sm ${metric === k ? 'border-apex text-apex font-bold' : 'border-line text-zinc-400'}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {exId && data && data.length < 2 && (
        <p className="text-sm text-zinc-500">Il faut au moins 2 jours d'entraînement sur cet exercice.</p>
      )}

      {enough && (
        <>
          <p className="text-sm">
            {title} : {first} {unit} → <b>{last} {unit}</b>{' '}
            <span className={diff >= 0 ? 'text-green-400' : 'text-red-400'}>
              ({diff >= 0 ? '+' : ''}{diff} {unit})
            </span>
          </p>
          {plateau && (
            <p className="text-xs text-apex">
              Plateau détecté : les 3 dernières séances ne dépassent pas le meilleur résultat précédent.
            </p>
          )}
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <LineChart data={data}>
                <CartesianGrid stroke="#1f1f1f" />
                <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} formatter={(v) => [`${v} ${unit}`, title]} />
                <Line type="monotone" dataKey="value" stroke="#c6ff00" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
