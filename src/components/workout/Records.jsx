import { useLiveQuery } from 'dexie-react-hooks';
import { getActiveProfileId } from '../../db/database';
import { exerciseStats } from '../../utils/stats';

export default function Records() {
  const stats = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? exerciseStats(id) : [];
  }, []);

  const plateaus = (stats || []).filter((s) => s.plateau);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Records personnels</p>

      {plateaus.length > 0 && (
        <div className="border border-apex rounded-lg p-3 text-xs space-y-1">
          <p className="font-bold text-apex">Plateau détecté</p>
          {plateaus.map((s) => (
            <p key={s.ex.id} className="text-zinc-300">
              {s.ex.name} : pas de progrès sur les 3 dernières séances.
            </p>
          ))}
          <p className="text-zinc-400">
            Piste : une semaine de décharge (charges réduites de 10 %, mêmes exercices), puis reprise.
          </p>
        </div>
      )}

      {stats?.length === 0 && <p className="text-sm text-zinc-500">Les records apparaissent après vos premières séries.</p>}
      <ul className="space-y-1 text-sm">
        {stats?.map((s) => (
          <li key={s.ex.id} className="flex justify-between gap-2">
            <span>{s.ex.name}</span>
            <span className="text-zinc-400 text-right">
              {s.bw
                ? `${s.bestReps} rép.`
                : `${s.bestWeight} kg · 1RM ≈ ${s.best1RM} kg`}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-zinc-500">Le 1RM est estimé (formule d'Epley) : c'est un repère, pas une mesure.</p>
    </section>
  );
}
