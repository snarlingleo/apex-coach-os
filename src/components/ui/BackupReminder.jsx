import { useState } from 'react';

const DAY = 86400000;
const LIMIT = 14;

export const markExported = () => localStorage.setItem('lastManualExport', String(Date.now()));

export default function BackupReminder() {
  const [hidden, setHidden] = useState(false);
  const last = Number(localStorage.getItem('lastManualExport')) || 0;
  const auto = Number(localStorage.getItem('lastAutoBackup')) || 0;
  const ref = Math.max(last, auto);
  const days = ref ? Math.floor((Date.now() - ref) / DAY) : null;

  if (hidden || (days !== null && days < LIMIT)) return null;

  return (
    <section className="bg-card border border-yellow-400 rounded-xl p-4 space-y-2" role="status">
      <p className="text-sm font-bold text-yellow-400">Pensez à sauvegarder vos données</p>
      <p className="text-xs text-zinc-400">
        {days === null
          ? 'Aucune sauvegarde enregistrée sur cet appareil.'
          : `Dernière sauvegarde il y a ${days} jours.`}{' '}
        Vos données sont stockées uniquement sur cet appareil. Utilisez « Exporter mes données » dans Profil.
      </p>
      <button onClick={() => setHidden(true)} className="text-xs text-zinc-500 underline">Masquer pour cette session</button>
    </section>
  );
}
