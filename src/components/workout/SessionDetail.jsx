import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';

export default function SessionDetail({ session }) {
  const exercises = useLiveQuery(() => db.exercises.toArray(), []);
  const sets = useLiveQuery(() => db.sets.where('sessionId').equals(session.id).sortBy('date'), [session.id]);

  if (!sets || !exercises) return null;

  const work = sets.filter((s) => !s.warmup);
  const volume = work.reduce((a, s) => a + s.weight * s.reps, 0);
  const totalReps = work.reduce((a, s) => a + s.reps, 0);
  const end = session.endedAt || (sets.length ? sets[sets.length - 1].date : session.date);
  const minutes = Math.max(0, Math.round((end - session.date) / 60000));

  const order = [];
  const groups = {};
  for (const s of sets) {
    if (!groups[s.exerciseId]) {
      groups[s.exerciseId] = [];
      order.push(s.exerciseId);
    }
    groups[s.exerciseId].push(s);
  }
  const nameOf = (id) => exercises.find((e) => e.id === id)?.name || '?';

  return (
    <div className="mt-2 p-3 bg-black rounded-lg text-xs space-y-2">
      <p className="text-zinc-400">
        Durée : {minutes} min · Séries de travail : {work.length} · Répétitions : {totalReps} · Volume : {Math.round(volume)} kg
      </p>
      {session.note && <p className="text-zinc-300">Note : {session.note}</p>}
      {order.map((id) => (
        <div key={id}>
          <p className="font-bold text-white">{nameOf(id)}</p>
          <ul className="text-zinc-400">
            {groups[id].map((s) => (
              <li key={s.id}>
                {s.warmup ? 'Échauffement · ' : ''}{s.weight} kg × {s.reps}
                {s.rpe ? ` · RPE ${s.rpe}` : ''}{s.note ? ` — ${s.note}` : ''}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {order.length === 0 && <p className="text-zinc-500">Aucune série enregistrée.</p>}
    </div>
  );
}
