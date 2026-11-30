import { useState } from 'react';
import { getReminders, saveReminders } from '../../utils/reminders';
import NumField from '../ui/NumField';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ReminderSettings() {
  const [r, setR] = useState(getReminders());
  const [msg, setMsg] = useState('');

  const update = (patch) => {
    const next = { ...r, ...patch };
    setR(next);
    saveReminders(next);
  };

  async function toggleNotify(on) {
    if (!on) return update({ notify: false });
    if (!('Notification' in window)) {
      setMsg('Les notifications ne sont pas prises en charge par ce navigateur.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      update({ notify: true });
      setMsg('Notifications activées.');
    } else {
      setMsg('Autorisation refusée : les rappels restent visibles dans l’application.');
    }
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Rappels</p>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={r.weigh} onChange={(e) => update({ weigh: e.target.checked })} />
        Rappel de pesée
      </label>
      <div>
        <label className="text-xs text-zinc-500">À partir de (heure, 0 à 23)</label>
        <NumField className={input} value={r.weighHour} min={0} max={23} onCommit={(v) => update({ weighHour: v })} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={r.train} onChange={(e) => update({ train: e.target.checked })} />
        Rappel de séance (si l'objectif hebdomadaire n'est pas atteint)
      </label>
      <div>
        <label className="text-xs text-zinc-500">À partir de (heure, 0 à 23)</label>
        <NumField className={input} value={r.trainHour} min={0} max={23} onCommit={(v) => update({ trainHour: v })} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={r.notify} onChange={(e) => toggleNotify(e.target.checked)} />
        Notification système
      </label>
      {msg && <p className="text-xs text-apex">{msg}</p>}
      <p className="text-xs text-zinc-500">
        Sans serveur, les rappels ne fonctionnent que lorsque l'application est ouverte ou en arrière-plan. Aucune notification n'arrive si elle est fermée. Le rappel d'export reste la bannière de l'Accueil.
      </p>
    </section>
  );
}
