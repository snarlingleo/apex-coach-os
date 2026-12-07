import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../../db/database';
import { mondayOf } from '../../utils/stats';
import { est1RM, isBodyweight } from '../../utils/progression';

const WEEK = 7 * 24 * 3600 * 1000;

async function weekData(profileId, from, to, exById) {
  const sessions = await db.sessions
    .where('profileId').equals(profileId)
    .filter((s) => s.date >= from && s.date < to)
    .toArray();
  const ids = new Set(sessions.map((s) => s.id));
  const sets = await db.sets.filter((s) => ids.has(s.sessionId) && !s.warmup).toArray();
  const volume = Math.round(sets.reduce((a, s) => a + (s.weight || 0) * (s.reps || 0), 0));
  const timed = sessions.filter((s) => s.endedAt);
  const minutes = timed.length
    ? Math.round(timed.reduce((a, s) => a + (s.endedAt - s.date), 0) / timed.length / 60000)
    : null;
  return { sessions: sessions.length, sets: sets.length, volume, minutes, rawSets: sets, exById };
}

// Nombre d'exercices dont le meilleur score de la semaine dépasse tout l'historique antérieur
async function countRecords(current, before, exById) {
  let n = 0;
  const bestNow = {};
  for (const s of current) {
    const bw = isBodyweight(exById.get(s.exerciseId));
    const v = bw ? s.reps : est1RM(s.weight, s.reps);
    bestNow[s.exerciseId] = Math.max(bestNow[s.exerciseId] || 0, v);
  }
  const bestBefore = {};
  for (const s of before) {
    const bw = isBodyweight(exById.get(s.exerciseId));
    const v = bw ? s.reps : est1RM(s.weight, s.reps);
    bestBefore[s.exerciseId] = Math.max(bestBefore[s.exerciseId] || 0, v);
  }
  for (const id of Object.keys(bestNow)) {
    if (bestBefore[id] && bestNow[id] > bestBefore[id]) n++;
  }
  return n;
}

const Delta = ({ now, prev, unit = '' }) => {
  if (prev === null || prev === undefined) return null;
  const d = Math.round((now - prev) * 10) / 10;
  if (d === 0) return <span className="text-zinc-500 text-xs"> =</span>;
  return (
    <span className={`text-xs ${d > 0 ? 'text-green-400' : 'text-red-400'}`}>
      {' '}{d > 0 ? '+' : ''}{d}{unit}
    </span>
  );
};

export default function WeeklySummary() {
  const data = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    if (!id) return null;
    const start = mondayOf().getTime();
    const exs = await db.exercises.toArray();
    const exById = new Map(exs.map((e) => [e.id, e]));
    const cur = await weekData(id, start, start + WEEK, exById);
    const prev = await weekData(id, start - WEEK, start, exById);

    // Historique antérieur à la semaine en cours, pour détecter les records
    const oldSessions = await db.sessions.where('profileId').equals(id).filter((s) => s.date < start).toArray();
    const oldIds = new Set(oldSessions.map((s) => s.id));
    const oldSets = await db.sets.filter((s) => oldIds.has(s.sessionId) && !s.warmup).toArray();
    const records = await countRecords(cur.rawSets, oldSets, exById);

    return { cur, prev, records };
  }, []);

  if (!data) return null;
  const { cur, prev, records } = data;
  const hasPrev = prev.sessions > 0;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-2">
      <p className="text-sm text-zinc-400">Résumé de la semaine (depuis lundi)</p>
      {cur.sessions === 0 ? (
        <p className="text-sm text-zinc-500">Aucune séance cette semaine pour l'instant.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <p>Séances : <b>{cur.sessions}</b><Delta now={cur.sessions} prev={hasPrev ? prev.sessions : null} /></p>
          <p>Séries : <b>{cur.sets}</b><Delta now={cur.sets} prev={hasPrev ? prev.sets : null} /></p>
          <p>Volume : <b>{cur.volume} kg</b><Delta now={cur.volume} prev={hasPrev ? prev.volume : null} /></p>
          <p>Durée moyenne : <b>{cur.minutes !== null ? `${cur.minutes} min` : 'pas de donnée'}</b></p>
          <p className="col-span-2">Records battus : <b>{records}</b></p>
        </div>
      )}
      {hasPrev && cur.sessions > 0 && (
        <p className="text-xs text-zinc-500">Les écarts sont calculés par rapport à la semaine précédente complète.</p>
      )}
    </section>
  );
}
