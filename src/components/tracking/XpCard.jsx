import { useLiveQuery } from 'dexie-react-hooks';
import { computeXp } from '../../utils/xp';

const PARTS = [
  ['sessions', 'Séances'],
  ['records', 'Records'],
  ['meals', 'Nutrition'],
  ['checkins', 'Check-ins'],
  ['measures', 'Mensurations']
];

function Bar({ value, max, done }) {
  return (
    <span className="block h-2 rounded-full bg-black overflow-hidden">
      <span
        className={`block h-full ${done ? 'bg-green-400' : 'bg-apex'}`}
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </span>
  );
}

export default function XpCard({ profile }) {
  const d = useLiveQuery(() => computeXp(profile), [profile.id, profile.goal, profile.days]);
  if (!d) return null;

  const span = d.to - d.from;
  const doneCount = d.challenges.filter((c) => c.value >= c.goal).length;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-4" aria-label="Niveau et défis">
      <div>
        <p className="text-sm text-zinc-400">Niveau</p>
        <p className="text-3xl font-black text-apex">
          {d.level} <span className="text-lg text-white">{d.title}</span>
        </p>
        <div className="mt-2">
          <Bar value={d.xp - d.from} max={span} />
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          {d.xp} XP · encore {d.to - d.xp} XP pour le niveau {d.level + 1}
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          {PARTS.map(([k, l]) => `${l} ${d.parts[k]}`).join(' · ')}
        </p>
      </div>

      <div>
        <p className="text-sm text-zinc-400 mb-2">
          Défis de la semaine ({doneCount}/{d.challenges.length})
        </p>
        <ul className="space-y-3">
          {d.challenges.map((c) => {
            const ok = c.value >= c.goal;
            return (
              <li key={c.id}>
                <div className="flex justify-between text-sm gap-2">
                  <span className={ok ? 'text-green-400' : ''}>{ok ? '✓ ' : ''}{c.text}</span>
                  <span className="text-zinc-400 whitespace-nowrap">{Math.min(c.value, c.goal)}/{c.goal}</span>
                </div>
                <div className="mt-1">
                  <Bar value={c.value} max={c.goal} done={ok} />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-zinc-500 mt-3">Les défis se remettent à zéro chaque lundi.</p>
      </div>
    </section>
  );
}
