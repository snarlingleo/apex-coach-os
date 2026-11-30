import { useState } from 'react';
import { db } from '../../db/database';
import { programs } from '../../db/programs';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ProgramPicker({ onStart }) {
  const [pi, setPi] = useState(0);
  const program = programs[pi];

  async function start(day) {
    const exs = await db.exercises.toArray();
    const plan = [];
    for (const item of day.exercises) {
      const found = exs.find((e) => e.name === item.name);
      if (found) plan.push({ exerciseId: found.id, sets: item.sets });
    }
    onStart(plan, `${program.name} · ${day.name}`);
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Programmes</p>
      <select className={input} value={pi} onChange={(e) => setPi(Number(e.target.value))}>
        {programs.map((p, i) => (
          <option key={p.name} value={i}>{p.name}</option>
        ))}
      </select>
      <div className="space-y-2">
        {program.days.map((d) => (
          <div key={d.name} className="border border-line rounded-lg p-3">
            <div className="flex justify-between items-center">
              <span className="font-bold">{d.name}</span>
              <button onClick={() => start(d)} className="px-3 py-1 rounded-lg bg-apex text-black text-sm font-bold">
                Démarrer
              </button>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {d.exercises.map((e) => `${e.name} (${e.sets})`).join(' · ')}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
