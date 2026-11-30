import { useState } from 'react';
import { getTheme, setTheme } from '../../utils/theme';

const OPTIONS = [
  ['dark', 'Sombre'],
  ['light', 'Clair'],
  ['auto', 'Automatique (réglage de l’appareil)']
];

export default function ThemeSettings() {
  const [t, setT] = useState(getTheme());

  function choose(v) {
    setT(v);
    setTheme(v);
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Apparence</p>
      <div className="space-y-2">
        {OPTIONS.map(([v, label]) => (
          <label key={v} className="flex items-center gap-3 text-sm">
            <input type="radio" name="theme" checked={t === v} onChange={() => choose(v)} />
            {label}
          </label>
        ))}
      </div>
    </section>
  );
}
