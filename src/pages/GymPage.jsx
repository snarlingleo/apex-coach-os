import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import ActiveSession from '../components/workout/ActiveSession';
import PlateCalculator from '../components/workout/PlateCalculator';
import ProgramPicker from '../components/workout/ProgramPicker';
import SessionDetail from '../components/workout/SessionDetail';
import ExerciseManager from '../components/workout/ExerciseManager';
import WeeklyVolume from '../components/workout/WeeklyVolume';
import FatigueCard from '../components/workout/FatigueCard';
import MuscleTrend from '../components/workout/MuscleTrend';
import WeeklySummary from '../components/workout/WeeklySummary';
import Records from '../components/workout/Records';
import LoadChart from '../components/charts/LoadChart';
import ConfirmButton from '../components/ui/ConfirmButton';
import NumField from '../components/ui/NumField';
import { getRestDefault, est1RM, isBodyweight } from '../utils/progression';
import { shareSummary } from '../utils/shareImage';
import { toast } from '../utils/notify';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const vol = (list) => Math.round(list.reduce((a, s) => a + (s.weight || 0) * (s.reps || 0), 0));

async function buildSummary(sessionId) {
  const session = await db.sessions.get(sessionId);
  const exs = await db.exercises.toArray();
  const byId = Object.fromEntries(exs.map((e) => [e.id, e]));
  const work = (await db.sets.where('sessionId').equals(sessionId).toArray()).filter((s) => !s.warmup);

  const groups = {};
  for (const s of work) (groups[s.exerciseId] ||= []).push(s);

  const records = [];
  const best = [];
  for (const [idStr, list] of Object.entries(groups)) {
    const id = Number(idStr);
    const ex = byId[id];
    const bw = isBodyweight(ex);
    const score = (s) => (bw ? s.reps : est1RM(s.weight, s.reps));
    const top = list.reduce((a, s) => (score(s) > score(a) ? s : a), list[0]);
    best.push({ name: ex?.name || '?', sets: list.length, top, bw });
    const prev = (await db.sets.where('exerciseId').equals(id).toArray()).filter(
      (s) => s.sessionId !== sessionId && !s.warmup
    );
    if (prev.length && score(top) > Math.max(...prev.map(score))) {
      records.push({ name: ex?.name || '?', text: bw ? `${top.reps} répétitions` : `1RM estimé ${score(top)} kg` });
    }
  }

  const others = await db.sessions
    .where('profileId').equals(session.profileId)
    .filter((s) => s.id !== sessionId && s.endedAt && s.date < session.date)
    .toArray();
  others.sort((a, b) => a.date - b.date);
  const last = others[others.length - 1];
  let compare = null;
  if (last) {
    const lastWork = (await db.sets.where('sessionId').equals(last.id).toArray()).filter((s) => !s.warmup);
    compare = { label: last.label || 'Séance précédente', volume: vol(lastWork), sets: lastWork.length };
  }

  return {
    label: session.label || 'Séance libre',
    minutes: Math.max(1, Math.round((Date.now() - session.date) / 60000)),
    volume: vol(work),
    sets: work.length,
    records,
    best,
    compare
  };
}

function Summary({ s, onClose }) {
  const diff = s.compare ? s.volume - s.compare.volume : 0;
  const pct = s.compare && s.compare.volume > 0 ? Math.round((diff / s.compare.volume) * 100) : null;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-apex">Séance terminée 🎉</h1>
        <p className="text-sm text-zinc-400">{s.label}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-card border border-line rounded-xl p-3"><p className="text-2xl font-black">{s.minutes}</p><p className="text-xs text-zinc-500">minutes</p></div>
        <div className="bg-card border border-line rounded-xl p-3"><p className="text-2xl font-black">{s.sets}</p><p className="text-xs text-zinc-500">séries</p></div>
        <div className="bg-card border border-line rounded-xl p-3"><p className="text-2xl font-black">{s.volume}</p><p className="text-xs text-zinc-500">kg de volume</p></div>
      </div>

      {s.records.length > 0 && (
        <section className="bg-card border border-apex rounded-xl p-4">
          <p className="text-sm font-bold text-apex mb-2">🏆 {s.records.length} record(s) battu(s)</p>
          <ul className="text-sm space-y-1">
            {s.records.map((r) => (
              <li key={r.name} className="flex justify-between"><span>{r.name}</span><span className="text-zinc-400">{r.text}</span></li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-1">Comparaison avec la séance précédente</p>
        {s.compare ? (
          <p className="text-sm">
            {s.compare.label} : {s.compare.volume} kg en {s.compare.sets} séries.{' '}
            <b className={diff >= 0 ? 'text-green-400' : 'text-red-400'}>
              {diff >= 0 ? '+' : ''}{diff} kg{pct !== null ? ` (${diff >= 0 ? '+' : ''}${pct} %)` : ''}
            </b>
          </p>
        ) : (
          <p className="text-sm text-zinc-500">Première séance enregistrée : rien à comparer pour l'instant.</p>
        )}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Meilleure série par exercice</p>
        <ul className="text-sm space-y-1">
          {s.best.map((b) => (
            <li key={b.name} className="flex justify-between gap-2">
              <span>{b.name} <span className="text-zinc-500">({b.sets} séries)</span></span>
              <span className="text-zinc-400">{b.bw && !b.top.weight ? `${b.top.reps} rép.` : `${b.top.weight} kg × ${b.top.reps}`}</span>
            </li>
          ))}
        </ul>
      </section>
      <button
        onClick={async () => {
          const r = await shareSummary(s);
          if (r === 'download') toast('Image enregistrée.');
        }}
        className="w-full p-3 rounded-full border border-apex text-apex font-bold"
      >
        Partager le résumé
      </button>
      <button onClick={onClose} className="w-full p-3 bg-apex text-white font-bold">Fermer</button>
    </div>
  );
}

export default function GymPage() {
  const [sessionId, setSessionId] = useState(() => {
    const v = Number(localStorage.getItem('activeSessionId'));
    return v || null;
  });
  const [openId, setOpenId] = useState(null);
  const [rest, setRest] = useState(getRestDefault());
  const [summary, setSummary] = useState(null);

  // Nettoie une séance active qui n'existe plus (supprimée ou base restaurée)
  useEffect(() => {
    if (!sessionId) return;
    db.sessions.get(sessionId).then((s) => {
      if (!s) {
        localStorage.removeItem('activeSessionId');
        setSessionId(null);
      }
    });
  }, []);

  const history = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    const list = await db.sessions.where('profileId').equals(id).reverse().sortBy('date');
    return Promise.all(
      list.map(async (s) => {
        const sets = await db.sets.where('sessionId').equals(s.id).toArray();
        return { ...s, count: sets.filter((x) => !x.warmup).length };
      })
    );
  }, []);

  async function create(plan = [], label = '') {
    const profileId = await getActiveProfileId();
    const id = await db.sessions.add({ profileId, date: Date.now(), plan, label });
    localStorage.setItem('activeSessionId', String(id));
    setSummary(null);
    setSessionId(id);
  }

  async function duplicate(s) {
    const sets = (await db.sets.where('sessionId').equals(s.id).sortBy('date')).filter((x) => !x.warmup);
    const order = [];
    const count = {};
    for (const x of sets) {
      if (!(x.exerciseId in count)) {
        count[x.exerciseId] = 0;
        order.push(x.exerciseId);
      }
      count[x.exerciseId]++;
    }
    await create(
      order.map((id) => {
        const w = s.plan?.find((p) => p.exerciseId === id)?.weight;
        return { exerciseId: id, sets: count[id], ...(w !== undefined ? { weight: w } : {}) };
      }),
      `${s.label || 'Séance'} (copie)`
    );
  }

  async function finish() {
    const id = sessionId;
    const count = await db.sets.where('sessionId').equals(id).count();
    let sum = null;
    if (count === 0) {
      await db.sessions.delete(id);
    } else {
      await db.sessions.update(id, { endedAt: Date.now() });
      try {
        sum = await buildSummary(id);
      } catch (e) {
        sum = null;
      }
    }
    localStorage.removeItem('activeSessionId');
    setSessionId(null);
    setSummary(sum);
  }

  async function remove(id) {
    await db.sets.where('sessionId').equals(id).delete();
    await db.sessions.delete(id);
  }

  function saveRest(v) {
    localStorage.setItem('restSeconds', String(v));
    setRest(v);
  }

  if (sessionId) return <ActiveSession sessionId={sessionId} onFinish={finish} />;
  if (summary) return <Summary s={summary} onClose={() => setSummary(null)} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Salle</h1>

      <button onClick={() => create()} className="w-full p-4 bg-apex text-white font-black text-lg">
        Démarrer une séance libre
      </button>

      <ProgramPicker onStart={create} />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Repos par défaut (secondes)</p>
        <NumField className={input} value={rest} min={15} max={600} onCommit={saveRest} />
        <p className="text-xs text-zinc-500 mt-1">Chaque exercice peut avoir son propre repos, réglable pendant la séance.</p>
      </section>

      <WeeklyVolume />
      <WeeklySummary />
      <FatigueCard />
      <MuscleTrend />
      <Records />
      <LoadChart />
      <PlateCalculator />
      <ExerciseManager />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Historique</p>
        {history?.length === 0 && <p className="text-sm text-zinc-500">Aucune séance enregistrée.</p>}
        <ul className="space-y-3 text-sm">
          {history?.map((s) => (
            <li key={s.id}>
              <div className="flex justify-between items-center gap-2">
                <button onClick={() => setOpenId(openId === s.id ? null : s.id)} className="flex-1 text-left">
                  <span className="block">
                    {new Date(s.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                  {s.label && <span className="block text-xs text-zinc-500">{s.label}</span>}
                </button>
                <span className="text-zinc-400">{s.count} séries</span>
                <button onClick={() => duplicate(s)} className="text-xs text-apex">Dupliquer</button>
                <ConfirmButton onConfirm={() => remove(s.id)} message="Supprimer cette séance et toutes ses séries ?" />
              </div>
              {openId === s.id && <SessionDetail session={s} />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
