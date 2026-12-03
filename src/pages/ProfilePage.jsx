import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { exportAll, importAll } from '../utils/backupManager';
import { parseZeppCsv, sleepToScore } from '../utils/zeppParser';
import { saveWeight } from '../utils/weightLog';
import { askConfirm, toast } from '../utils/notify';
import NumField from '../components/ui/NumField';
import InstallHint from '../components/ui/InstallHint';
import BackupReminder, { markExported } from '../components/ui/BackupReminder';
import MeasuresTracker from '../components/body/MeasuresTracker';
import PhotoGallery from '../components/body/PhotoGallery';
import ReminderSettings from '../components/body/ReminderSettings';
import ProfileManager from '../components/body/ProfileManager';
import PinSettings from '../components/body/PinSettings';
import AutoBackup from '../components/body/AutoBackup';
import CsvExport from '../components/body/CsvExport';
import ThemeSettings from '../components/body/ThemeSettings';

const field = 'w-full bg-card border border-line rounded-xl p-3 text-white';
const GOALS = [['mass', '💪 Masse'], ['cut', '🔥 Sèche'], ['maintain', '⚖️ Maintien']];
const LEVELS = [['beginner', '🌱 Débutant'], ['intermediate', '💪 Intermédiaire'], ['advanced', '🔥 Avancé']];

function Pills({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([k, text]) => (
        <button key={k} onClick={() => onChange(k)} aria-pressed={value === k} className={`choice ${value === k ? 'on' : ''}`} style={{ width: 'auto', padding: '10px 16px' }}>
          {text}
        </button>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  });

  if (!profile) return null;

  const update = (k, v) => db.profiles.update(profile.id, { [k]: v });

  async function onImport(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!(await askConfirm('Cette action remplace toutes les données actuelles. Continuer ?'))) return;
    try {
      await importAll(file);
      toast('Sauvegarde restaurée. Rechargement…');
      setTimeout(() => location.reload(), 900);
    } catch (err) {
      toast(err.message);
    }
  }

  async function onZepp(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const rows = parseZeppCsv(await file.text());
    for (const r of rows) {
      const values = { sleep: sleepToScore(r.sleepHours), sleepHours: r.sleepHours };
      if (r.rhr) values.rhr = r.rhr;
      const existing = await db.recoveries
        .where('profileId').equals(profile.id)
        .filter((x) => x.date === r.date)
        .first();
      if (existing) await db.recoveries.update(existing.id, values);
      else await db.recoveries.add({ profileId: profile.id, date: r.date, ...values });
    }
    toast(`${rows.length} nuit(s) importée(s).`);
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-black text-apex">Profil</h1>

      <InstallHint />
      <BackupReminder />

      <label className="block text-sm text-zinc-400">Prénom</label>
      <input className={field} value={profile.name} onChange={(e) => update('name', e.target.value)} />

      <label className="block text-sm text-zinc-400">Âge (14 à 100)</label>
      <NumField className={field} value={profile.age} min={14} max={100} onCommit={(v) => update('age', v)} />

      <label className="block text-sm text-zinc-400">Taille en cm (120 à 230)</label>
      <NumField className={field} value={profile.height} min={120} max={230} onCommit={(v) => update('height', v)} />

      <label className="block text-sm text-zinc-400">Poids en kg (30 à 250)</label>
      <NumField className={field} value={profile.weight} min={30} max={250} onCommit={(v) => update('weight', v)} />
      <button
        onClick={() => { saveWeight(profile.weight); toast('Pesée du jour enregistrée.'); }}
        className="w-full p-3 rounded-full border border-apex text-apex font-bold"
      >
        Enregistrer la pesée du jour
      </button>

      <label className="block text-sm text-zinc-400">Sexe</label>
      <Pills options={[['M', '👨 Homme'], ['F', '👩 Femme']]} value={profile.sex} onChange={(v) => update('sex', v)} />

      <label className="block text-sm text-zinc-400">Objectif</label>
      <Pills options={GOALS} value={profile.goal} onChange={(v) => update('goal', v)} />

      <label className="block text-sm text-zinc-400">Niveau</label>
      <Pills options={LEVELS} value={profile.level || 'beginner'} onChange={(v) => update('level', v)} />

      <label className="block text-sm text-zinc-400">Jours d'entraînement par semaine</label>
      <Pills options={[2, 3, 4, 5, 6].map((d) => [d, String(d)])} value={profile.days} onChange={(v) => update('days', Number(v))} />

      <ThemeSettings />
      <ProfileManager currentId={profile.id} />
      <ReminderSettings />
      <MeasuresTracker profileId={profile.id} />
      <PhotoGallery profileId={profile.id} />

      <section className="bg-card border border-line rounded-xl p-4 space-y-3 mt-4">
        <p className="text-sm text-zinc-400">Sauvegarde manuelle</p>
        <button
          onClick={async () => { await exportAll(); markExported(); toast('Sauvegarde exportée.'); }}
          className="w-full p-3 bg-apex text-white font-bold"
        >
          Exporter mes données (JSON)
        </button>
        <label className="block text-xs text-zinc-500">Restaurer une sauvegarde</label>
        <input type="file" accept="application/json,.json" onChange={onImport} className="text-sm" />
      </section>

      <AutoBackup />
      <CsvExport profileId={profile.id} />
      <PinSettings />

      <section className="bg-card border border-line rounded-xl p-4 space-y-2">
        <p className="text-sm text-zinc-400">Import Zepp (CSV : date,sleep, et rhr en option)</p>
        <input type="file" accept=".csv,.csv,text/csv" onChange={onZepp} className="text-sm" />
      </section>
    </div>
  );
}
