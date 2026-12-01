import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../../db/database';
import { programs } from '../../db/programs';
import { generateProgram } from '../../utils/programGenerator';
import { toast } from '../../utils/notify';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

async function buildPlan(day) {
  const exs = await db.exercises.toArray();
  const plan = [];
  for (const item of day.exercises) {
    const found = exs.find((e) => e.name === item.name);
    if (found) plan.push({ exerciseId: found.id, sets: item.sets });
  }
  return plan;
}

function DayCard({ d, onStart }) {
  return (
    <div className="border border-line rounded-lg p-3">
      <div className="flex justify-between items-center gap-2">
        <span className="font-bold">{d.name}</span>
        <button onClick={onStart} className="px-3 py-1 rounded-lg bg-apex text-black text-sm font-bold">
          Démarrer
        </button>
      </div>
      <p className="text-xs text-zinc-500 mt-1">{d.exercises.map((e) => `${e.name} (${e.sets})`).join(' · ')}</p>
    </div>
  );
}

export default function ProgramPicker({ onStart }) {
  const [pi, setPi] = useState(0);
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  }, []);

  const program = programs[pi];
  const mine = profile ? generateProgram(profile) : null;

  async function start(day, label, extra = '') {
    const plan = await buildPlan(day);
    if (!plan.length) {
      toast('Aucun exercice de ce programme n’a été trouvé dans la bibliothèque.');
      return;
    }
    onStart(plan, `${label} · ${day.name}${extra}`);
  }

  return (
    <div className="space-y-4">
      {mine && (
        <section className="bg-card border border-apex rounded-xl p-4 space-y-3">
          <div>
            <p className="text-sm text-apex font-bold">Programme pour vous : {mine.name}</p>
            <p className="text-xs text-zinc-400 mt-1">{mine.reason}</p>
            <p className="text-xs text-zinc-400">
              Cible : {mine.reps} répétitions par série · repos conseillé : {mine.rest} s.
            </p>
          </div>
          <div className="space-y-2">
            {mine.days.map((d, i) => (
              <DayCard key={`${d.name}-${i}`} d={d} onStart={() => start(d, mine.name, ` · ${mine.reps} rép.`)} />
            ))}
          </div>
          <p className="text-xs text-zinc-500">
            Ce programme se met à jour quand vous changez votre niveau, votre objectif ou vos jours d'entraînement dans Profil. Ce sont des repères généraux, pas un avis médical.
          </p>
        </section>
      )}

      <section className="bg-card border border-line rounded-xl p-4 space-y-3">
        <p className="text-sm text-zinc-400">Autres programmes</p>
        <select className={input} value={pi} onChange={(e) => setPi(Number(e.target.value))} aria-label="Choisir un programme">
          {programs.map((p, i) => (
            <option key={p.name} value={i}>{p.name}</option>
          ))}
        </select>
        <div className="space-y-2">
          {program.days.map((d) => (
            <DayCard key={d.name} d={d} onStart={() => start(d, program.name)} />
          ))}
        </div>
      </section>
    </div>
  );
}
