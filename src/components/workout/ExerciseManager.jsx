import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import ConfirmButton from '../ui/ConfirmButton';

const MUSCLES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Avant-bras', 'Quadriceps', 'Ischios', 'Fessiers', 'Mollets', 'Jambes', 'Abdominaux'];
const EQUIP = ['Barre', 'Haltères', 'Machine', 'Poulie', 'Barre EZ', 'Poids du corps', 'Autre'];
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ExerciseManager() {
  const custom = useLiveQuery(() => db.exercises.filter((e) => e.custom === true).toArray(), []);
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState(MUSCLES[0]);
  const [equipment, setEquipment] = useState(EQUIP[0]);
  const [msg, setMsg] = useState('');

  async function add() {
    const n = name.trim();
    if (!n) return;
    const all = await db.exercises.toArray();
    if (all.some((e) => e.name.toLowerCase() === n.toLowerCase())) {
      setMsg('Un exercice portant ce nom existe déjà.');
      return;
    }
    await db.exercises.add({ name: n, muscle, equipment, custom: true });
    setName('');
    setMsg('Exercice ajouté.');
  }

  async function rename(e) {
    const n = window.prompt('Nouveau nom', e.name);
    if (n && n.trim()) await db.exercises.update(e.id, { name: n.trim() });
  }

  async function remove(e) {
    const used = await db.sets.where('exerciseId').equals(e.id).count();
    if (used > 0) {
      window.alert('Cet exercice a des séries enregistrées : suppression impossible. Vous pouvez le renommer.');
      return;
    }
    await db.exercises.delete(e.id);
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Exercices personnalisés</p>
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
      {msg && <p className="text-xs text-apex">{msg}</p>}
      <ul className="space-y-2 text-sm">
        {custom?.length === 0 && <li className="text-zinc-500">Aucun exercice personnalisé.</li>}
        {custom?.map((e) => (
          <li key={e.id} className="flex justify-between items-center gap-2">
            <span className="flex-1">{e.name} <span className="text-zinc-500 text-xs">{e.muscle} · {e.equipment}</span></span>
            <button onClick={() => rename(e)} className="text-xs text-zinc-300">Renommer</button>
            <ConfirmButton onConfirm={() => remove(e)} message="Supprimer cet exercice ?" />
          </li>
        ))}
      </ul>
    </section>
  );
}
