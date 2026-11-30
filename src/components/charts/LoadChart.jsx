import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { db } from '../../db/database';
import { dayKey } from '../../utils/dateUtils';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function LoadChart() {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const [exId, setExId] = useState('');

  const data = useLiveQuery(async () => {
    if (!exId) return [];
    const all = await db.sets.where('exerciseId').equals(Number(exId)).toArray();
    const sets = all.filter((s) => !s.warmup);
    const byDay = {};
    for (const s of sets) {
      const d = dayKey(new Date(s.date));
      byDay[d] = Math.max(byDay[d] || 0, s.weight);
    }
    return Object.entries(byDay)
      .map(([date, kg]) => ({ date, kg }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [exId]);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Progression des charges (kg)</p>
      <select className={input} value={exId} onChange={(e) => setExId(e.target.value)}>
        <option value="">Choisir un exercice</option>
        {exercises?.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>
      {exId && data?.length < 2 && (
        <p className="text-sm text-zinc-500">Il faut au moins 2 jours d'entraînement sur cet exercice.</p>
      )}
      {data?.length >= 2 && (
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid stroke="#1f1f1f" />
              <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={['dataMin - 2', 'dataMax + 2']} />
              <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} />
              <Line type="monotone" dataKey="kg" stroke="#c6ff00" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
