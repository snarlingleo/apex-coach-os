import { useState } from 'react';
import { db, setActiveProfileId } from '../../db/database';
import { generateProgram } from '../../utils/programGenerator';
import NumField from '../ui/NumField';

const empty = { name: '', sex: 'M', age: 25, height: 175, weight: 75, level: 'beginner', goal: 'mass', days: 4 };
const field = 'w-full bg-card border border-line rounded-xl p-3 text-white';
const label = 'block text-xs uppercase tracking-wide text-zinc-400 mb-1';

const GOALS = [
  ['mass', '💪', 'Prise de masse'],
  ['cut', '🔥', 'Sèche'],
  ['maintain', '⚖️', 'Maintien']
];
const LEVELS = [
  ['beginner', '🌱', 'Débutant', '< 6 mois'],
  ['intermediate', '💪', 'Intermédiaire', '6 mois à 2 ans'],
  ['advanced', '🔥', 'Avancé', '2 ans et +']
];

function Choice({ on, icon, text, small, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`choice ${on ? 'on' : ''}`} aria-pressed={on}>
      <span aria-hidden="true">{icon}</span>
      <span className="font-bold">{text}</span>
      {small && <small>{small}</small>}
    </button>
  );
}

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

  const program = generateProgram(form);
  const valid = step !== 0 || form.name.trim().length > 0;
  const titles = [
    ['Bienvenue 🏋️', 'Quelques informations pour calculer vos besoins'],
    ['Votre objectif 🎯', 'Qu’est-ce qui vous motive ?'],
    ['Votre niveau 📊', 'Pour adapter votre programme'],
    ['C’est parti ! 🚀', 'Votre programme est prêt']
  ];

  return (
    <div className="min-h-full p-6 pt-safe flex flex-col max-w-md mx-auto w-full">
      <div className="dots" aria-label={`Étape ${step + 1} sur 4`}>
        {[0, 1, 2, 3].map((i) => <span key={i} className={i === step ? 'on' : ''} />)}
      </div>
      <h1 className="text-2xl font-black">{titles[step]}</h1>
      <p className="text-sm text-zinc-400 mb-5">{titles[step]}</p>

      <div className="flex-1 space-y-3">
        {step === 0 && (
          <>
            <div>
              <label className={label}>Prénom *</label>
              <input className={field} value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Choice on={form.sex === 'M'} icon="👨" text="Homme" onClick={() => set('sex', 'M')} />
              <Choice on={form.sex === 'F'} icon="👩" text="Femme" onClick={() => set('sex', 'F')} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className={label}>Âge</label><NumField className={field} value={form.age} min={14} max={100} onCommit={(v) => set('age', v)} /></div>
              <div><label className={label}>Taille cm</label><NumField className={field} value={form.height} min={120} max={230} onCommit={(v) => set('height', v)} /></div>
              <div><label className={label}>Poids kg</label><NumField className={field} value={form.weight} min={30} max={250} onCommit={(v) => set('weight', v)} /></div>
            </div>
          </>
        )}

        {step === 1 && GOALS.map(([k, icon, text]) => (
          <Choice key={k} on={form.goal === k} icon={icon} text={text} onClick={() => set('goal', k)} />
        ))}

        {step === 2 && LEVELS.map(([k, icon, text, small]) => (
          <Choice key={k} on={form.level === k} icon={icon} text={text} small={small} onClick={() => set('level', k)} />
        ))}

        {step === 3 && (
          <>
            <p className={label}>Jours d'entraînement par semaine</p>
            <div className="grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('days', d)}
                  aria-pressed={form.days === d}
                  className={`choice justify-center ${form.days === d ? 'on' : ''}`}
                  style={{ padding: '12px 0' }}
                >
                  {d}
                </button>
              ))}
            </div>
            <section className="bg-card border border-apex rounded-xl p-4 space-y-2">
              <p className="text-sm text-apex font-bold">Programme pour vous : {program.name}</p>
              <p className="text-xs text-zinc-400">{program.reason}</p>
              <p className="text-xs text-zinc-400">Cible : {program.reps} répétitions · repos conseillé : {program.rest} s.</p>
              <ul className="text-xs text-zinc-300 space-y-1">
                {program.days.map((d, i) => (
                  <li key={i}><b>{d.name}</b> : {d.exercises.length} exercices</li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 mt-6 pb-safe">
        {step < 3 ? (
          <button disabled={!valid} onClick={() => setStep(step + 1)} className="p-3 bg-apex text-white font-bold disabled:opacity-40">
            Suivant →
          </button>
        ) : (
          <button onClick={finish} className="p-3 bg-apex text-white font-bold">🚀 Commencer !</button>
        )}
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="p-3 rounded-full border border-line text-white">← Retour</button>
        )}
        {step === 0 && onCancel && (
          <button onClick={onCancel} className="p-3 rounded-full border border-line text-white">Annuler</button>
        )}
      </div>
    </div>
  );
}
