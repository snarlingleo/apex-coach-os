import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../../db/database';
import { exerciseStats } from '../../utils/stats';
import { dayKey } from '../../utils/dateUtils';

const DAY = 24 * 3600 * 1000;
const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

export default function FatigueCard() {
  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    if (!id) return null;

    const since = Date.now() - 7 * DAY;
    const sessions = await db.sessions.where('profileId').equals(id).toArray();
    const recent = new Set(sessions.filter((s) => s.date >= since).map((s) => s.id));
    const sets = await db.sets.filter((s) => recent.has(s.sessionId) && !s.warmup).toArray();
    const rpes = sets.map((s) => s.rpe).filter(Boolean);

    const weekKey = dayKey(new Date(Date.now() - 7 * DAY));
    const baseKey = dayKey(new Date(Date.now() - 28 * DAY));
    const allRecs = await db.recoveries
      .where('profileId').equals(id)
      .filter((r) => r.date >= baseKey)
      .toArray();
    const week = allRecs.filter((r) => r.date >= weekKey);
    const base = allRecs.filter((r) => r.date < weekKey);

    const sleep = avg(week.map((r) => r.sleepHours).filter(Boolean));
    const rhr = avg(week.map((r) => r.rhr).filter(Boolean));
    const rhrBase = avg(base.map((r) => r.rhr).filter(Boolean));

    const stats = await exerciseStats(id);
    const plateaus = stats.filter((s) => s.plateau).map((s) => s.ex.name);

    return {
      sessions: recent.size,
      sets: sets.length,
      avgRpe: avg(rpes),
      sleep,
      rhr,
      rhrBase,
      plateaus
    };
  }, []);

  if (!data) return null;

  const signals = [];
  if (data.avgRpe !== null && data.avgRpe >= 9) signals.push('Effort moyen très élevé (RPE 9 ou plus).');
  if (data.sleep !== null && data.sleep < 6.5) signals.push('Sommeil moyen inférieur à 6 h 30.');
  if (data.plateaus.length >= 3) signals.push('Au moins 3 exercices en plateau.');
  if (data.rhr !== null && data.rhrBase !== null && data.rhr - data.rhrBase >= 5) {
    signals.push(`FC au repos en hausse de ${Math.round(data.rhr - data.rhrBase)} bpm par rapport aux 3 semaines précédentes.`);
  }
  const deload = signals.length >= 2;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-2">
      <p className="text-sm text-zinc-400">Fatigue et récupération (7 derniers jours)</p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <p>Séances : <b>{data.sessions}</b></p>
        <p>Séries : <b>{data.sets}</b></p>
        <p>RPE moyen : <b>{data.avgRpe !== null ? data.avgRpe.toFixed(1) : 'pas de donnée'}</b></p>
        <p>Sommeil : <b>{data.sleep !== null ? `${data.sleep.toFixed(1)} h` : 'pas de donnée'}</b></p>
        <p>FC repos : <b>{data.rhr !== null ? `${Math.round(data.rhr)} bpm` : 'pas de donnée'}</b></p>
        <p>Plateaux : <b>{data.plateaus.length}</b></p>
      </div>
      {data.plateaus.length > 0 && (
        <p className="text-xs text-zinc-500">En plateau : {data.plateaus.join(', ')}.</p>
      )}
      {signals.length > 0 && (
        <ul className="text-xs text-apex space-y-1">
          {signals.map((a) => <li key={a}>{a}</li>)}
        </ul>
      )}
      {deload && (
        <div className="border border-apex rounded-lg p-3 text-sm">
          <p className="font-bold text-apex">Semaine de décharge à envisager</p>
          <p className="text-xs text-zinc-400 mt-1">
            Plusieurs signaux convergent. Une approche courante : garder les mêmes exercices, réduire le volume d'environ 40 à 50 % et la charge d'environ 10 %, sans aller à l'échec.
          </p>
        </div>
      )}
    </section>
  );
}
