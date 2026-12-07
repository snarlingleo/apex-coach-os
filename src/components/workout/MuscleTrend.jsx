import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../../db/database';
import { mondayOf } from '../../utils/stats';

const WEEKS = 6;
const PUSH = ['pector', 'épaule', 'epaule', 'deltoï', 'deltoi', 'triceps'];
const PULL = ['dos', 'biceps', 'trapèze', 'trapeze', 'lombaire'];

const kind = (muscle) => {
  const m = String(muscle || '').toLowerCase();
  if (PUSH.some((k) => m.includes(k))) return 'push';
  if (PULL.some((k) => m.includes(k))) return 'pull';
  return null;
};

// Débuts de semaine (lundi), du plus ancien au plus récent
const weekStarts = () => {
  const out = [];
  for (let i = WEEKS - 1; i >= 0; i--) {
    const d = mondayOf();
    d.setDate(d.getDate() - 7 * i);
    out.push(d);
  }
  return out;
};

export default function MuscleTrend() {
  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    if (!id) return null;
    const starts = weekStarts();
    const startMs = starts.map((d) => d.getTime());
    const sessions = await db.sessions.where('profileId').equals(id).filter((s) => s.date >= startMs[0]).toArray();
    const weekOf = new Map();
    for (const s of sessions) {
      let w = -1;
      for (let i = 0; i < startMs.length; i++) if (s.date >= startMs[i]) w = i;
      if (w >= 0) weekOf.set(s.id, w);
    }
    const exs = await db.exercises.toArray();
    const muscleOf = new Map(exs.map((e) => [e.id, e.muscle || 'Autre']));
    const sets = await db.sets.filter((s) => weekOf.has(s.sessionId) && !s.warmup).toArray();

    const rows = {};
    let push = 0;
    let pull = 0;
    for (const s of sets) {
      const m = muscleOf.get(s.exerciseId) || 'Autre';
      rows[m] ||= Array(WEEKS).fill(0);
      rows[m][weekOf.get(s.sessionId)]++;
      const k = kind(m);
      if (k === 'push') push++;
      if (k === 'pull') pull++;
    }
    const list = Object.entries(rows)
      .map(([muscle, counts]) => ({ muscle, counts, total: counts.reduce((a, b) => a + b, 0) }))
      .sort((a, b) => b.total - a.total);
    const labels = starts.map((d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`);
    return { list, labels, push, pull };
  }, []);

  if (!data) return null;
  const { list, labels, push, pull } = data;
  const ratio = push > 0 && pull > 0 ? push / pull : null;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Séries par muscle ({WEEKS} dernières semaines)</p>
      {list.length === 0 ? (
        <p className="text-sm text-zinc-500">Aucune série enregistrée sur cette période.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-zinc-500">
                <th className="text-left font-normal pb-1">Muscle</th>
                {labels.map((l) => (
                  <th key={l} className="font-normal pb-1 px-1">{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.muscle} className="border-t border-line">
                  <td className="py-1 pr-2">{r.muscle}</td>
                  {r.counts.map((c, i) => (
                    <td
                      key={i}
                      className={`text-center px-1 ${c === 0 ? 'text-zinc-600' : i === WEEKS - 1 ? 'text-apex font-bold' : ''}`}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-zinc-500">Dernière colonne : semaine en cours. Les dates sont des lundis.</p>
      {ratio !== null && (
        <p className="text-sm">
          Poussée / tirage : <b>{push}</b> / <b>{pull}</b> (ratio {ratio.toFixed(2)})
          {ratio > 1.5 && <span className="block text-xs text-apex">Beaucoup plus de poussée que de tirage : pensez à ajouter du tirage.</span>}
          {ratio < 0.67 && <span className="block text-xs text-apex">Beaucoup plus de tirage que de poussée : pensez à ajouter de la poussée.</span>}
        </p>
      )}
    </section>
  );
}
