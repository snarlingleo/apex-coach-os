import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { generateProgram } from '../../utils/programGenerator';
import { weekSessions } from '../../utils/summary';
import { toast } from '../../utils/notify';

export default function TodayWorkout({ profile, onNavigate }) {
  const done = useLiveQuery(async () => (await weekSessions(profile.id)).length, [profile.id]);
  if (done === undefined) return null;

  const prog = generateProgram(profile);
  const day = prog.days[done % prog.days.length];
  const totalSets = day.exercises.reduce((a, e) => a + e.sets, 0);
  const minutes = Math.round((totalSets * 2.5) / 5) * 5;
  const active = Boolean(Number(localStorage.getItem('activeSessionId')));

  async function start() {
    if (active) return onNavigate?.('gym');
    const exs = await db.exercises.toArray();
    const plan = [];
    for (const item of day.exercises) {
      const found = exs.find((e) => e.name === item.name);
      if (found) plan.push({ exerciseId: found.id, sets: item.sets });
    }
    if (!plan.length) {
      toast('Aucun exercice de cette séance n’a été trouvé dans la bibliothèque.');
      return;
    }
    const id = await db.sessions.add({
      profileId: profile.id,
      date: Date.now(),
      plan,
      label: `${prog.name} · ${day.name}`
    });
    localStorage.setItem('activeSessionId', String(id));
    onNavigate?.('gym');
  }

  return (
    <section className="bg-card border border-apex rounded-xl p-5 space-y-3" aria-label="Séance du jour">
      <p className="text-xs uppercase tracking-widest text-apex">Séance du jour</p>
      <h2 className="text-2xl font-black">{day.name}</h2>
      <p className="text-sm text-zinc-400">
        ~{minutes} min · {day.exercises.length} exercices · {totalSets} séries · {prog.reps} répétitions · repos {prog.rest} s
      </p>
      <ul className="text-sm space-y-1">
        {day.exercises.map((e) => (
          <li key={e.name} className="flex justify-between border-b border-line pb-1 last:border-0">
            <span>{e.name}</span>
            <span className="text-zinc-400">{e.sets} séries</span>
          </li>
        ))}
      </ul>
      <button onClick={start} className="w-full p-3 bg-apex text-white font-bold">
        {active ? 'Reprendre la séance en cours' : '▶ Démarrer'}
      </button>
      <p className="text-xs text-zinc-500">
        Séance {(done % prog.days.length) + 1} sur {prog.days.length} de votre programme ({done} faite(s) cette semaine).
      </p>
    </section>
  );
}
