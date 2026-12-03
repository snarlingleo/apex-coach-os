import { useLiveQuery } from 'dexie-react-hooks';
import { analyze } from '../../utils/trainingAnalysis';

const MODE = {
  normal: ['Progression normale', 'text-green-400', 'Aucun signal de fatigue. Continuez le programme.'],
  light: ['Séance allégée conseillée', 'text-yellow-400', 'Une série en moins par exercice, charges inchangées.'],
  deload: ['Semaine de décharge conseillée', 'text-red-400', 'Moitié moins de séries et charges à 90 %.']
};
const COLOR = { low: 'bg-yellow-400', ok: 'bg-green-400', high: 'bg-red-400' };

export default function ProgressionCard({ profile }) {
  const a = useLiveQuery(() => analyze(profile), [profile.id]);
  if (!a) return null;
  const [title, cls, text] = MODE[a.mode];

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3" aria-label="Progression">
      <div>
        <p className="text-sm text-zinc-400">Progression automatique</p>
        <p className={`text-lg font-black ${cls}`}>{title}</p>
        <p className="text-xs text-zinc-400">{text}</p>
        {a.reasons.map((r) => <p key={r} className="text-xs text-zinc-500 mt-1">• {r}</p>)}
      </div>

      {a.volume.length > 0 ? (
        <div>
          <p className="text-xs text-zinc-500 mb-1">Séries par muscle sur 7 jours</p>
          <ul className="space-y-1">
            {a.volume.map((v) => (
              <li key={v.muscle} className="flex items-center gap-2 text-xs">
                <span className="w-24">{v.muscle}</span>
                <span className="flex-1 h-2 rounded-full bg-black overflow-hidden">
                  <span className={`block h-full ${COLOR[v.state]}`} style={{ width: `${Math.min(100, (v.sets / v.max) * 100)}%` }} />
                </span>
                <span className="w-8 text-right text-zinc-400">{v.sets}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-zinc-500">Le volume par muscle apparaît après vos premières séances.</p>
      )}

      {a.tips.length > 0 && (
        <ul className="text-xs text-zinc-300 space-y-1">
          {a.tips.slice(0, 4).map((t) => <li key={t}>→ {t}</li>)}
        </ul>
      )}
    </section>
  );
}
