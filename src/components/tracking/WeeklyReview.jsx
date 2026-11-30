import { useLiveQuery } from 'dexie-react-hooks';
import { weekSummary } from '../../utils/summary';

const Row = ({ label, children }) => (
  <div className="flex justify-between text-sm">
    <span className="text-zinc-400">{label}</span>
    <span>{children}</span>
  </div>
);

export default function WeeklyReview({ profile, targets }) {
  const s = useLiveQuery(() => weekSummary(profile.id), [profile.id]);
  if (!s) return null;

  const pct = Math.min(100, Math.round((s.sessions / profile.days) * 100));

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-2">
      <p className="text-sm text-zinc-400">Bilan de la semaine (depuis lundi)</p>

      <Row label="Séances">{s.sessions} / {profile.days} prévues</Row>
      <div className="h-2 bg-black rounded-full overflow-hidden">
        <div className="h-full bg-apex" style={{ width: `${pct}%` }} />
      </div>

      <Row label="Séries de travail">{s.workSets}</Row>
      <Row label="Volume total">{s.volume} kg</Row>
      <Row label="Calories moyennes">
        {s.avgKcal === null ? '—' : `${Math.round(s.avgKcal)} / ${targets.kcal} kcal`}
      </Row>
      <Row label="Protéines moyennes">
        {s.avgProt === null ? '—' : `${Math.round(s.avgProt)} / ${targets.p} g`}
      </Row>
      <Row label="Évolution du poids">
        {s.weightChange === null ? '—' : `${s.weightChange > 0 ? '+' : ''}${s.weightChange} kg`}
      </Row>
      <Row label="Sommeil moyen (Zepp)">{s.avgSleep === null ? '—' : `${s.avgSleep.toFixed(1)} h`}</Row>

      <p className="text-xs text-zinc-500">
        Calories et protéines sont calculées sur {s.mealDays} jour(s) avec repas. Un tiret signifie « pas de donnée ».
      </p>
    </section>
  );
}
