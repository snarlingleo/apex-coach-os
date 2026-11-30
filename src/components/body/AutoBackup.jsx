import { useState } from 'react';
import { autoSupported, chooseFile, writeBackup } from '../../utils/autoBackup';

export default function AutoBackup() {
  const [enabled, setEnabled] = useState(localStorage.getItem('autoBackup') === '1');
  const [last, setLast] = useState(Number(localStorage.getItem('lastAutoBackup')) || 0);
  const [msg, setMsg] = useState('');

  if (!autoSupported()) {
    return (
      <section className="bg-card border border-line rounded-xl p-4 space-y-1">
        <p className="text-sm text-zinc-400">Sauvegarde automatique</p>
        <p className="text-xs text-zinc-500">
          Disponible uniquement sur PC avec Edge ou Chrome. Sur téléphone, utilisez l'export manuel.
        </p>
      </section>
    );
  }

  function report(r) {
    if (r.ok) {
      setLast(Date.now());
      setMsg('Sauvegarde écrite dans le fichier.');
    } else if (r.reason === 'permission') {
      setMsg('Autorisation requise : cliquez sur « Sauvegarder maintenant » et acceptez.');
    } else {
      setMsg('Aucun fichier choisi.');
    }
  }

  async function choose() {
    try {
      await chooseFile();
      localStorage.setItem('autoBackup', '1');
      setEnabled(true);
      report(await writeBackup(true));
    } catch (e) {
      if (e.name !== 'AbortError') setMsg('Impossible de choisir ce fichier.');
    }
  }

  async function now() {
    try {
      report(await writeBackup(true));
    } catch {
      setMsg('Écriture impossible. Choisissez à nouveau le fichier.');
    }
  }

  function disable() {
    localStorage.setItem('autoBackup', '0');
    setEnabled(false);
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Sauvegarde automatique (PC)</p>
      <p className="text-xs text-zinc-500">
        Écrit un fichier JSON de votre choix toutes les 10 minutes et à la fermeture de l'onglet, tant que l'application est ouverte. Choisissez un dossier synchronisé (OneDrive par exemple) pour une copie hors de l'appareil.
      </p>
      <div className="flex gap-2">
        <button onClick={choose} className="flex-1 p-3 rounded-lg border border-apex text-apex font-bold">
          {enabled ? 'Changer de fichier' : 'Choisir le fichier'}
        </button>
        {enabled && (
          <button onClick={now} className="flex-1 p-3 rounded-lg border border-line">Sauvegarder maintenant</button>
        )}
      </div>
      {enabled && (
        <div className="flex justify-between text-xs text-zinc-400">
          <span>Activée{last ? ` · dernière : ${new Date(last).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</span>
          <button onClick={disable} className="text-red-400">Désactiver</button>
        </div>
      )}
      {msg && <p className="text-xs text-apex">{msg}</p>}
      <p className="text-xs text-zinc-500">
        Après un redémarrage du navigateur, il peut redemander l'autorisation : un clic sur « Sauvegarder maintenant » suffit.
      </p>
    </section>
  );
}
