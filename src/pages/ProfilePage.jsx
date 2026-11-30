import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { GOALS } from '../utils/coachEngine';
import { exportAll, importAll } from '../utils/backupManager';
import { parseZeppCsv, sleepToScore } from '../utils/zeppParser';
import { saveWeight } from '../utils/weightLog';
import { LIMITS } from '../utils/limits';
import NumField from '../components/ui/NumField';

const field = 'w-full bg-card border border-line rounded-lg p-3 text-white';

export default function ProfilePage() {
  const [msg, setMsg] = useState('');
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  });

  if (!profile) return null;

  const update = (k, v) => db.profiles.update(profile.id, { [k]: v });

  async function onImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!window.confirm('Cette action remplace toutes les données actuelles. Continuer ?')) return;
    try {
      await importAll(file);
      setMsg('Sauvegarde restaurée. Rechargement…');
      setTimeout(() => location.reload(), 800);
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function onZepp(e) {
    const file = e.target.files[0];
    if (!file) return;
    const rows = parseZeppCsv(await file.text());
    for (const r of rows) {
      await db.recoveries.add({ profileId: profile.id, date: r.date, sleep: sleepToScore(r.sleepHours), sleepHours: r.sleepHours });
    }
    setMsg(`${rows.length} nuit(s) importée(s).`);
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-black text-apex">Profil</h1>

      <label className="block text-sm text-zinc-400">Prénom</label>
      <input className={field} value={profile.name} onChange={(e) => update('name', e.target.value)} />

      <label className="block text-sm text-zinc-400">Âge ({LIMITS.age}–{LIMITS.age})</label>
      <NumField className={field} value={profile.age} min={LIMITS.age} max={LIMITS.age} onCommit={(v) => update('age', v)} />

      <label className="block text-sm text-zinc-400">Taille en cm ({LIMITS.height}–{LIMITS.height})</label>
      <NumField className={field} value={profile.height} min={LIMITS.height} max={LIMITS.height} onCommit={(v) => update('height', v)} />

      <label className="block text-sm text-zinc-400">Poids en kg ({LIMITS.weight}–{LIMITS.weight})</label>
      <NumField className={field} value={profile.weight} min={LIMITS.weight} max={LIMITS.weight} onCommit={(v) => update('weight', v)} />
      <button
        onClick={() => { saveWeight(profile.weight); setMsg('Pesée du jour enregistrée.'); }}
        className="w-full p-3 rounded-lg border border-apex text-apex font-bold"
      >
        Enregistrer la pesée du jour
      </button>

      <label className="block text-sm text-zinc-400">Objectif</label>
      <select className={field} value={profile.goal} onChange={(e) => update('goal', e.target.value)}>
        {Object.entries(GOALS).map(([k, g]) => (
          <option key={k} value={k}>{g.label}</option>
        ))}
      </select>

      <label className="block text-sm text-zinc-400">Jours d'entraînement par semaine</label>
      <select className={field} value={profile.days} onChange={(e) => update('days', Number(e.target.value))}>
        {[2, 3, 4, 5, 6].map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <section className="bg-card border border-line rounded-xl p-4 space-y-3 mt-4">
        <p className="text-sm text-zinc-400">Sauvegarde</p>
        <button
          onClick={async () => { await exportAll(); setMsg('Sauvegarde exportée.'); }}
          className="w-full p-3 rounded-lg bg-apex text-black font-bold"
        >
          Exporter mes données (JSON)
        </button>
        <label className="block text-xs text-zinc-500">Restaurer une sauvegarde</label>
        <input type="file" accept="application/json,.json" onChange={onImport} className="text-sm" />
      </section>

      <section className="bg-card border border-line rounded-xl p-4 space-y-2">
        <p className="text-sm text-zinc-400">Import Zepp (CSV : date,sleep)</p>
        <input type="file" accept=".csv,text/csv" onChange={onZepp} className="text-sm" />
      </section>

      {msg && <p className="text-sm text-apex">{msg}</p>}
    </div>
  );
}
