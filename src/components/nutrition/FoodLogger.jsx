import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { seed } from '../../db/seedData';
import { CATEGORIES, defaultCategory } from '../../utils/nutritionStats';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export function halalCheck(text) {
  const t = text.toLowerCase();
  return seed.halalKeywords.filter((k) => t.includes(k.toLowerCase()));
}

export default function FoodLogger({ onAdd }) {
  const foods = useLiveQuery(() => db.foods.toArray(), []);
  const [foodId, setFoodId] = useState('');
  const [grams, setGrams] = useState(100);
  const [category, setCategory] = useState(defaultCategory());
  const [search, setSearch] = useState('');
  const [label, setLabel] = useState('');
  const [custom, setCustom] = useState({ name: '', kcal: '', p: '', c: '', f: '' });
  const [msg, setMsg] = useState('');

  const found = halalCheck(label);
  const food = foods?.find((f) => f.id === Number(foodId));

  const sorted = (foods || [])
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || a.name.localeCompare(b.name));

  function add() {
    if (!food || !(grams > 0)) return;
    const k = grams / 100;
    onAdd({
      name: `${food.name} (${grams} g)`,
      category,
      kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k
    });
  }

  async function toggleFav() {
    if (food) await db.foods.update(food.id, { favorite: !food.favorite });
  }

  async function addCustom() {
    const n = custom.name.trim();
    const num = (v) => Math.max(0, Number(String(v).replace(',', '.')) || 0);
    if (!n) return;
    if ((foods || []).some((f) => f.name.toLowerCase() === n.toLowerCase())) {
      setMsg('Un aliment portant ce nom existe déjà.');
      return;
    }
    await db.foods.add({
      name: n, kcal: num(custom.kcal), p: num(custom.p), c: num(custom.c), f: num(custom.f),
      halal: 'a-verifier', custom: true
    });
    setCustom({ name: '', kcal: '', p: '', c: '', f: '' });
    setMsg('Aliment ajouté (valeurs pour 100 g).');
  }

  async function removeCustom() {
    if (food?.custom && window.confirm('Supprimer cet aliment personnalisé ?')) {
      await db.foods.delete(food.id);
      setFoodId('');
    }
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Ajouter un aliment</p>
      <input className={input} placeholder="Rechercher un aliment" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select className={input} value={foodId} onChange={(e) => setFoodId(e.target.value)}>
        <option value="">Choisir un aliment</option>
        {sorted.map((f) => (
          <option key={f.id} value={f.id}>
            {f.favorite ? '★ ' : ''}{f.name} {f.halal === 'oui' ? '✓ halal' : '(à vérifier)'}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Quantité (g)</label>
          <input type="number" className={input} value={grams} onChange={(e) => setGrams(Number(e.target.value))} />
        </div>
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Repas</label>
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={add} disabled={!food} className="flex-1 p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
          Ajouter au journal
        </button>
        <button onClick={toggleFav} disabled={!food} className="px-4 rounded-lg border border-line disabled:opacity-40">
          {food?.favorite ? '★' : '☆'}
        </button>
        {food?.custom && (
          <button onClick={removeCustom} className="px-3 rounded-lg border border-line text-red-400 text-sm">Supprimer</button>
        )}
      </div>

      <details className="pt-3 border-t border-line">
        <summary className="text-sm text-zinc-400 cursor-pointer">Créer un aliment personnalisé (pour 100 g)</summary>
        <div className="space-y-2 mt-2">
          <input className={input} placeholder="Nom" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
          <div className="grid grid-cols-4 gap-2">
            {[['kcal', 'kcal'], ['p', 'Prot.'], ['c', 'Gluc.'], ['f', 'Lip.']].map(([k, l]) => (
              <input key={k} className={input} placeholder={l} inputMode="decimal"
                value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: e.target.value })} />
            ))}
          </div>
          <button onClick={addCustom} disabled={!custom.name.trim()} className="w-full p-2 rounded-lg border border-apex text-apex font-bold disabled:opacity-40">
            Enregistrer l'aliment
          </button>
          {msg && <p className="text-xs text-apex">{msg}</p>}
        </div>
      </details>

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
