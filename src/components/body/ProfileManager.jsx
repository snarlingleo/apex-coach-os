import { useLiveQuery } from 'dexie-react-hooks';
import { db, setActiveProfileId } from '../../db/database';
import { askConfirm, toast } from '../../utils/notify';

export default function ProfileManager({ currentId }) {
  const profiles = useLiveQuery(() => db.profiles.toArray(), []);

  function switchTo(id) {
    setActiveProfileId(id);
    localStorage.removeItem('activeSessionId');
    location.reload();
  }

  async function remove(p) {
    const ok = await askConfirm(`Supprimer le profil « ${p.name} » et toutes ses données ? Action définitive.`);
    if (!ok) return;
    const tables = [db.sessions, db.sets, db.meals, db.recoveries, db.measures, db.water, db.plans, db.photos, db.profiles];
    await db.transaction('rw', tables, async () => {
      const ids = (await db.sessions.where('profileId').equals(p.id).toArray()).map((s) => s.id);
      if (ids.length) await db.sets.where('sessionId').anyOf(ids).delete();
      for (const t of [db.sessions, db.meals, db.recoveries, db.measures, db.water, db.plans, db.photos]) {
        await t.where('profileId').equals(p.id).delete();
      }
      await db.profiles.delete(p.id);
    });
    localStorage.removeItem(`weightLog:${p.id}`);
    localStorage.removeItem(`goals:${p.id}`);
    toast('Profil supprimé.');
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Profils</p>
      <ul className="space-y-2 text-sm">
        {profiles?.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <span className="flex-1">
              {p.name || 'Sans nom'}
              {p.id === currentId && <span className="text-apex text-xs"> · actif</span>}
            </span>
            {p.id !== currentId && (
              <>
                <button onClick={() => switchTo(p.id)} className="text-xs text-apex">Utiliser</button>
                <button onClick={() => remove(p)} className="text-xs text-red-400">Supprimer</button>
              </>
            )}
          </li>
        ))}
      </ul>
      <button
        onClick={() => window.dispatchEvent(new Event('apex-new-profile'))}
        className="w-full p-3 rounded-lg border border-apex text-apex font-bold"
      >
        Créer un nouveau profil
      </button>
      <p className="text-xs text-zinc-500">
        Chaque profil a ses séances, repas, poids, mensurations, photos et objectifs. Les exercices, aliments, recettes, prix et la liste de courses restent communs.
      </p>
    </section>
  );
}
