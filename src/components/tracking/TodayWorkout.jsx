import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { generateProgram } from '../../utils/programGenerator';
import { weekSessions } from '../../utils/summary';
import { analyze, suggestFor, adjustSets } from '../../utils/trainingAnalysis';
import { isBodyweight } from '../../utils/progression';
import { toast } from '../../utils/notify';

const LABEL = { light: 'Allégée', deload: 'Décharge' };

export default function TodayWorkout({ profile, onNavigate }) {
  const [keepNormal, setKeepNormal] = useState(false);
  const data = useLiveQuery(async () => ({
    done: (await weekSessions(profile.id)).length,
    exs: await db.exercises.toArray(),
    a: await analyze(profile)
  }), [profile.id]);
  if (!data) return null;

  const { done, exs, a } = data;
  const mode = keepNormal ? 'normal' : a.mode;
  const prog = generateProgram(profile);
  const day = prog.days[done % prog.days.length];
  const byName = Object.fromEntries(exs.map((e) => [e.name, e]));

  const rows = day.exercises.map((item) => {
    const ex = byName[item.name];
    const sug = ex ? suggestFor({ ...a, mode }, ex) : null;
    return { ...item, id: ex?.id, bw: isBodyweight(ex), sets: adjustSets(item.sets, mode), sug };
  });

  const totalSets = rows.reduce((s, r) => s + r.sets, 0);
  const minutes = Math.round((totalSets * 2.5) / 5) * 5;
  const active = Boolean(Number(localStorage.getItem('activeSessionId')));

  async function start() {
    if (active) return onNavigate?.('gym');
    const plan = rows
      .filter((r) => r.id)
      .map((r) => ({ exerciseId: r.id, sets: r.sets, ...(r.sug && !r.bw ? { weight: r.sug.weight } : {}) }));
    if (!plan.length) {
      toast('Aucun exercice de cette séance n’a été trouvé dans la bibliothèque.');
      return;
    }
    const id = await db.sessions.add({
      profileId: profile.id,
      date: Date.now(),
      plan,
      label: `${prog.name} · ${day.name}${LABEL[mode] ? ` · ${LABEL[mode]}` : ''}`
    });
    localStorage.setItem('activeSessionId', String(id));
    onNavigate?.('gym');
  }

  return (
    <section className="bg-card border border-apex rounded-xl p-5 space-y-3" aria-label="Séance du jour">
      <p className="text-xs uppercase tracking-widest text-apex">Séance du jour{LABEL[mode] ? ` · ${LABEL[mode]}` : ''}</p>
      <h2 className="text-2xl font-black">{day.name}</h2>
      <p className="text-sm text-zinc-400">
        ~{minutes} min · {rows.length} exercices · {totalSets} séries · {prog.reps} répétitions · repos {prog.rest} s
      </p>

      {a.mode !== 'normal' && (
        <div className="text-xs rounded-lg border border-line p-2 space-y-1">
          <p className="font-bold">{keepNormal ? 'Séance normale conservée.' : a.mode === 'deload' ? 'Décharge appliquée : séries réduites de moitié, charges à 90 %.' : 'Version allégée : une série en moins par exercice.'}</p>
          {a.reasons.map((r) => <p key={r} className="text-zinc-400">• {r}</p>)}
          <button onClick={() => setKeepNormal(!keepNormal)} className="text-apex underline">
            {keepNormal ? 'Revenir à la version conseillée' : 'Garder la séance normale'}
          </button>
        </div>
      )}

      <ul className="text-sm space-y-1">
        {rows.map((r) => (
          <li key={r.name} className="flex justify-between gap-2 border-b border-line pb-1 last:border-0">
            <span>{r.name}</span>
            <span className="text-zinc-400 text-right">
              {r.sets} séries{r.sug ? ` · ${r.bw ? `${r.sug.reps} rép.` : `${r.sug.weight} kg × ${r.sug.reps}`}` : ''}
            </span>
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
