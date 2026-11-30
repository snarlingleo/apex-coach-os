import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import ConfirmButton from '../ui/ConfirmButton';
import MuscleMap from '../ui/MuscleMap';
import { askText, toast } from '../../utils/notify';

const MUSCLES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Avant-bras', 'Quadriceps', 'Ischios', 'Fessiers', 'Mollets', 'Jambes', 'Abdominaux'];
const EQUIP = ['Barre', 'Haltères', 'Machine', 'Poulie', 'Barre EZ', 'Poids du corps', 'Autre'];
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ExerciseManager() {
  const all = useLiveQuery(() => db.exercises.toArray(), []);
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState(MUSCLES[0]);
  const [equipment, setEquipment] = useState(EQUIP[0]);
  const [filter, setFilter] = useState('');

  const list = (all || [])
    .filter((e) => !filter || e.muscle === filter)
    .sort((a, b) => a.name.localeCompare(b.name));

  async function add() {
    const n = name.trim();
    if (!n) return;
    if ((all || []).some((e) => e.name.toLowerCase() === n.toLowerCase())) {
      toast('Un exercice portant ce nom existe déjà.');
      return;
    }
    await db.exercises.add({ name: n, muscle, equipment, custom: true });
    setName('');
    toast('Exercice ajouté.');
  }

  async function rename(e) {
    const n = await askText('Nouveau nom', e.name);
    if (n && n.trim()) {
      await db.exercises.update(e.id, { name: n.trim() });
      toast('Exercice renommé.');
    }
  }

  async function remove(e) {
    const used = await db.sets.where('exerciseId').equals(e.id).count();
    if (used > 0) {
      toast('Cet exercice a des séries enregistrées : suppression impossible. Vous pouvez le renommer.');
      return;
    }
    await db.exercises.delete(e.id);
    toast('Exercice supprimé.');
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Bibliothèque d'exercices</p>

      <select className={input} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrer par muscle">
        <option value="">Tous les muscles ({all?.length || 0})</option>
        {MUSCLES.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>

      <ul className="space-y-2">
        {list.map((e) => (
          <li key={e.id} className="flex items-center gap-3">
            <MuscleMap muscle={e.muscle} size={44} />
            <span className="flex-1 text-sm">
              {e.name}
              <span className="block text-xs text-zinc-500">{e.muscle} · {e.equipment}</span>
            </span>
            {e.custom && (
              <>
                <button onClick={() => rename(e)} className="text-xs text-zinc-300">Renommer</button>
                <ConfirmButton onConfirm={() => remove(e)} message="Supprimer cet exercice ?" />
              </>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-zinc-500">Aucun exercice.</li>}
      </ul>

      <details className="pt-3 border-t border-line">
        <summary className="text-sm text-zinc-400 cursor-pointer">Créer un exercice personnalisé</summary>
        <div className="space-y-3 mt-3">
          <input className={input} placeholder="Nom de l'exercice" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="flex gap-2">
            <select className={input} value={muscle} onChange={(e) => setMuscle(e.target.value)}>
              {MUSCLES.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select className={input} value={equipment} onChange={(e) => setEquipment(e.target.value)}>
              {EQUIP.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <button onClick={add} disabled={!name.trim()} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
            Ajouter l'exercice
          </button>
        </div>
      </details>
    </section>
  );
}
