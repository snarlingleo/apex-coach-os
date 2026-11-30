import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { activityDays } from '../../utils/summary';
import { dayKey } from '../../utils/dateUtils';

const HEAD = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function MonthCalendar({ profileId }) {
  const [cur, setCur] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [sel, setSel] = useState(null);
  const data = useLiveQuery(() => activityDays(profileId), [profileId]);

  const offset = (new Date(cur.y, cur.m, 1).getDay() + 6) % 7;
  const nDays = new Date(cur.y, cur.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= nDays; d++) cells.push(d);

  const keyOf = (d) => dayKey(new Date(cur.y, cur.m, d));
  const today = dayKey();

  const move = (delta) => {
    const d = new Date(cur.y, cur.m + delta, 1);
    setCur({ y: d.getFullYear(), m: d.getMonth() });
    setSel(null);
  };

  const monthLabel = new Date(cur.y, cur.m, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const monthSessions = data
    ? Array.from({ length: nDays }, (_, i) => (data.training[keyOf(i + 1)] || []).length).reduce((a, b) => a + b, 0)
    : 0;
  const selected = sel && data ? data.training[sel] || [] : [];

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={() => move(-1)} className="px-3 py-1 text-lg">←</button>
        <div className="text-center">
          <p className="text-sm capitalize">{monthLabel}</p>
          <p className="text-xs text-zinc-500">{monthSessions} séance(s)</p>
        </div>
        <button onClick={() => move(1)} className="px-3 py-1 text-lg">→</button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-zinc-500">
        {HEAD.map((h, i) => <span key={i}>{h}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const k = keyOf(d);
          const trained = data?.training[k]?.length > 0;
          const meal = data?.mealDays[k];
          return (
            <button
              key={k}
              onClick={() => setSel(sel === k ? null : k)}
              className={`aspect-square rounded-lg text-sm flex flex-col items-center justify-center border ${
                trained ? 'bg-apex text-black font-bold border-apex' : 'border-line text-zinc-300'
              } ${k === today ? 'ring-1 ring-white' : ''} ${sel === k ? 'outline outline-2 outline-white' : ''}`}
            >
              {d}
              {meal && !trained && <span className="w-1 h-1 rounded-full bg-apex mt-0.5" />}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-zinc-500">Case verte : séance. Point vert : repas enregistrés sans séance.</p>

      {sel && (
        <div className="text-sm space-y-1">
          <p className="text-zinc-400">{sel}</p>
          {selected.length === 0 && <p className="text-zinc-500">Aucune séance ce jour.</p>}
          {selected.map((s) => (
            <p key={s.id}>
              {new Date(s.date).toLocaleTimeString('fr-FR', { timeStyle: 'short' })} · {s.label} · {s.count} séries
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
