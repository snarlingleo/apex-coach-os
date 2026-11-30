import { useLiveQuery } from 'dexie-react-hooks';
import { weekAverages } from '../../utils/nutritionStats';

const Row = ({ label, value, target, unit }) => {
  const diff = Math.round(value - target);
  return (
    <div className="flex justify-between text-sm">
      <span>{label}</span>
      <span className="text-zinc-400">
        {Math.round(value)} / {target} {unit}{' '}
        <span className={diff >= 0 ? 'text-apex' : 'text-red-400'}>({diff >= 0 ? '+' : ''}{diff})</span>
      </span>
    </div>
  );
};

export default function WeekAverages({ profileId, targets }) {
  const avg = useLiveQuery(() => weekAverages(profileId), [profileId]);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-1">
      <p className="text-sm text-zinc-400">Moyennes sur 7 jours</p>
      {!avg && <p className="text-sm text-zinc-500">Pas encore de données.</p>}
      {avg && (
        <>
          <p className="text-xs text-zinc-500 mb-1">Calculées sur {avg.days} jour(s) renseigné(s). Écart à la cible entre parenthèses.</p>
          <Row label="Calories" value={avg.kcal} target={targets.kcal} unit="kcal" />
          <Row label="Protéines" value={avg.p} target={targets.p} unit="g" />
          <Row label="Glucides" value={avg.c} target={targets.c} unit="g" />
          <Row label="Lipides" value={avg.f} target={targets.f} unit="g" />
        </>
      )}
    </section>
  );
}
