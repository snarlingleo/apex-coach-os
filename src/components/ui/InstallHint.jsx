import { useState } from 'react';

const installed = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

export default function InstallHint() {
  const [open, setOpen] = useState(false);
  if (installed()) return null;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-2">
      <p className="text-sm text-zinc-400">Installer sur l’iPhone</p>
      <p className="text-xs text-zinc-500">
        L’application s’ouvre alors en plein écran, comme une application native, et garde mieux vos données.
      </p>
      <button onClick={() => setOpen(!open)} className="text-xs text-apex underline">
        {open ? 'Masquer les étapes' : 'Voir les étapes'}
      </button>
      {open && (
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Ouvrez l’application dans <b>Safari</b>.</li>
          <li>Touchez le bouton <b>Partager</b> (carré avec une flèche).</li>
          <li>Choisissez <b>Sur l’écran d’accueil</b>.</li>
          <li>Touchez <b>Ajouter</b>, puis ouvrez l’application depuis l’icône.</li>
        </ol>
      )}
    </section>
  );
}
