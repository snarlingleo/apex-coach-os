import { useState } from 'react';
import { db, setActiveProfileId } from '../../db/database';
import { GOALS } from '../../utils/coachEngine';
import NumField from '../ui/NumField';

const empty = { name: '', sex: 'M', age: 25, height: 175, weight: 75, level: 'beginner', goal: 'mass', days: 4 };
const field = 'w-full bg-card border border-line rounded-lg p-3 text-white';

export default function OnboardingWizard({ onDone, onCancel }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(empty);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function finish() {
    const id = await db.profiles.add({ ...form, createdAt: Date.now() });
    setActiveProfileId(id);
    localStorage.removeItem('activeSessionId');
    onDone();
  }

  const steps = [
    <div key="0" className="space-y-3">
      <label className="block text-sm text-zinc-400">Prénom</label>
      <input className={field} value={form.name} onChange={(e) => set('name', e.target.value)} />
      <label className="block text-sm text-zinc-400">Sexe</label>
      <select className={field} value={form.sex} onChange={(e) => set('sex', e.target.value)}>
        <option value="M">Homme</option>
        <option value="F">Femme</option>
      </select>
    </div>,
    <div key="1" className="space-y-3">
      <label className="block text-sm text-zinc-400">Âge (14 à 100)</label>
      <NumField className={field} value={form.age} min={14} max={100} onCommit={(v) => set('age', v)} />
      <label className="block text-sm text-zinc-400">Taille en cm (120 à 230)</label>
      <NumField className={field} value={form.height} min={120} max={230} onCommit={(v) => set('height', v)} />
      <label className="block text-sm text-zinc-400">Poids en kg (30 à 250)</label>
      <NumField className={field} value={form.weight} min={30} max={250} onCommit={(v) => set('weight', v)} />
    </div>,
    <div key="2" className="space-y-3">
      <label className="block text-sm text-zinc-400">Niveau</label>
      <select className={field} value={form.level} onChange={(e) => set('level', e.target.value)}>
        <option value="beginner">Débutant</option>
        <option value="intermediate">Intermédiaire</option>
        <option value="advanced">Avancé</option>
      </select>
      <label className="block text-sm text-zinc-400">Objectif</label>
      <select className={field} value={form.goal} onChange={(e) => set('goal', e.target.value)}>
        {Object.entries(GOALS).map(([k, g]) => (
          <option key={k} value={k}>{g.label}</option>
        ))}
      </select>
      <label className="block text-sm text-zinc-400">Jours d'entraînement par semaine</label>
      <select className={field} value={form.days} onChange={(e) => set('days', Number(e.target.value))}>
        {[2, 3, 4, 5, 6].map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </div>
  ];

  const valid = step !== 0 || form.name.trim().length > 0;

  return (
    <div className="min-h-full p-6 pt-safe flex flex-col">
      <h1 className="text-3xl font-black text-apex">APEX COACH OS</h1>
      <p className="text-zinc-400 mt-1 mb-6">Création du profil ({step + 1}/3)</p>
      <div className="flex-1">{steps[step]}</div>
      <div className="flex gap-3 mt-6 pb-safe">
        {step === 0 && onCancel && (
          <button onClick={onCancel} className="flex-1 p-3 rounded-lg border border-line text-white">
            Annuler
          </button>
        )}
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="flex-1 p-3 rounded-lg border border-line text-white">
            Retour
          </button>
        )}
        {step < 2 ? (
          <button
            disabled={!valid}
            onClick={() => setStep(step + 1)}
            className="flex-1 p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40"
          >
            Suivant
          </button>
        ) : (
          <button onClick={finish} className="flex-1 p-3 rounded-lg bg-apex text-black font-bold">
            Terminer
          </button>
        )}
      </div>
    </div>
  );
}
