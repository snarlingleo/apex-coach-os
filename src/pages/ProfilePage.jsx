import { saveWeight } from '../utils/weightLog';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { GOALS } from '../utils/coachEngine';
import { exportAll, importAll, daysSinceExport } from '../utils/backupManager';
import { parseZeppCsv, sleepToScore } from '../utils/zeppParser';

const field = 'w-full bg-card border border-line rounded-lg p-3 text-white';

export default function ProfilePage() {
  const [msg, setMsg] = useState('');
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  });

  if (!profile) return null;

  const update = (k, v) => db.profiles.update(profile.id, { [k]: v });
  const num = (k) => (e) => update(k, Number(e.target.value));
  const days = daysSinceExport();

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
      <label className="block text-sm text-zinc-400">Âge</label>
      <input type="number" className={field} value={profile.age} onChange={num('age')} />
      <label className="block text-sm text-zinc-400">Taille (cm)</label>
      <input type="number" className={field} value={profile.height} onChange={num('height')} />
      <label className="block text-sm text-zinc-400">Poids (kg)</label>
      <input type="number" className={field} value={profile.weight} onChange={num('weight')} />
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
      <select className={field} value={profile.days} onChange={num('days')}>
        {[2, 3, 4, 5, 6].map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <section className="bg-card border border-line rounded-xl p-4 space-y-3 mt-4">
        <p className="text-sm text-zinc-400">Sauvegarde</p>
        {(days === null || days >= 7) && (
          <p className="text-xs text-red-400">
            {days === null ? 'Aucune sauvegarde effectuée.' : `Dernière sauvegarde il y a ${days} jours.`}
          </p>
        )}
        <button onClick={exportAll} className="w-full p-3 rounded-lg bg-apex text-black font-bold">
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
