import { useEffect, useState } from 'react';
import { daysSinceExport } from '../../utils/backupManager';

export default function Banners({ onGoProfile }) {
  const [update, setUpdate] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const h = () => setUpdate(true);
    window.addEventListener('sw-update', h);
    return () => window.removeEventListener('sw-update', h);
  }, []);

  const days = daysSinceExport();
  const needExport = !hide && (days === null || days >= 7);

  return (
    <div className="space-y-2 mb-3">
      {update && (
        <div className="bg-card border border-apex rounded-lg p-3 text-sm flex items-center justify-between gap-2">
          <span>Nouvelle version disponible.</span>
          <button
            onClick={() => (window.__updateSW ? window.__updateSW(true) : location.reload())}
            className="px-3 py-1 rounded bg-apex text-black font-bold"
          >
            Mettre à jour
          </button>
        </div>
      )}
      {needExport && (
        <div className="bg-card border border-line rounded-lg p-3 text-sm flex items-center justify-between gap-2">
          <span className="text-zinc-300">
            {days === null ? 'Aucune sauvegarde effectuée.' : `Dernière sauvegarde il y a ${days} jours.`}
          </span>
          <span className="flex gap-2">
            <button onClick={onGoProfile} className="px-3 py-1 rounded bg-apex text-black font-bold">Exporter</button>
            <button onClick={() => setHide(true)} className="text-zinc-500">✕</button>
          </span>
        </div>
      )}
    </div>
  );
}
