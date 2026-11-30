import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { seed } from '../../db/seedData';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export function halalCheck(text) {
  const t = text.toLowerCase();
  return seed.halalKeywords.filter((k) => t.includes(k.toLowerCase()));
}

export default function FoodLogger({ onAdd }) {
  const foods = useLiveQuery(() => db.foods.toArray(), []);
  const [foodId, setFoodId] = useState('');
  const [grams, setGrams] = useState(100);
  const [label, setLabel] = useState('');

  const food = foods?.find((f) => f.id === Number(foodId));
  const found = halalCheck(label);

  function add() {
    if (!food) return;
    const k = grams / 100;
    onAdd({
      name: `${food.name} (${grams} g)`,
      kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k
    });
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Ajouter un aliment</p>
      <select className={input} value={foodId} onChange={(e) => setFoodId(e.target.value)}>
        <option value="">Choisir un aliment</option>
        {foods?.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name} {f.halal === 'oui' ? '✓ halal' : '(à vérifier)'}
          </option>
        ))}
      </select>
      <div>
        <label className="text-xs text-zinc-500">Quantité (g)</label>
        <input type="number" className={input} value={grams} onChange={(e) => setGrams(Number(e.target.value))} />
      </div>
      <button onClick={add} disabled={!food} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
        Ajouter au journal
      </button>

      <div className="pt-3 border-t border-line">
        <label className="text-xs text-zinc-500">Contrôle halal : collez une liste d'ingrédients</label>
        <textarea className={input} rows="2" value={label} onChange={(e) => setLabel(e.target.value)} />
        {label && (
          <p className={`text-xs mt-1 ${found.length ? 'text-red-400' : 'text-green-400'}`}>
            {found.length ? `Attention : ${found.join(', ')}` : 'Aucun mot-clé suspect détecté. Vérifiez toujours la certification.'}
          </p>
        )}
      </div>
    </section>
  );
}
