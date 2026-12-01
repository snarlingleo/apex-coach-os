import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { seed } from '../../db/seedData';
import { CATEGORIES, defaultCategory } from '../../utils/nutritionStats';
import { askConfirm, toast } from '../../utils/notify';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export function halalCheck(text) {
  const t = text.toLowerCase();
  return seed.halalKeywords.filter((k) => t.includes(k.toLowerCase()));
}

const r1 = (x) => Math.round(x * 10) / 10;

export default function FoodLogger({ onAdd }) {
  const foods = useLiveQuery(() => db.foods.toArray(), []);
  const [foodId, setFoodId] = useState('');
  const [grams, setGrams] = useState(100);
  const [category, setCategory] = useState(defaultCategory());
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [onlyHalal, setOnlyHalal] = useState(false);
  const [label, setLabel] = useState('');
  const [custom, setCustom] = useState({ name: '', kcal: '', p: '', c: '', f: '' });

  const found = halalCheck(label);
  const food = foods?.find((f) => f.id === Number(foodId));
  const cats = [...new Set((foods || []).map((f) => f.cat || 'Autres'))].sort();

  const filtered = (foods || [])
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .filter((f) => !cat || (f.cat || 'Autres') === cat)
    .filter((f) => !onlyHalal || f.halal === 'oui')
    .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || a.name.localeCompare(b.name));
  const shown = filtered.slice(0, 40);

  const k = (Number(grams) || 0) / 100;

  function add() {
    if (!food || !(grams > 0)) return;
    onAdd({
      name: `${food.name} (${grams} g)`,
      category,
      kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k
    });
    toast('Ajouté au journal.');
  }

  async function toggleFav() {
    if (food) await db.foods.update(food.id, { favorite: !food.favorite });
  }

  async function addCustom() {
    const n = custom.name.trim();
    const num = (v) => Math.max(0, Number(String(v).replace(',', '.')) || 0);
    if (!n) return;
    if ((foods || []).some((f) => f.name.toLowerCase() === n.toLowerCase())) {
      toast('Un aliment portant ce nom existe déjà.');
      return;
    }
    await db.foods.add({
      name: n, kcal: num(custom.kcal), p: num(custom.p), c: num(custom.c), f: num(custom.f),
      halal: 'a-verifier', cat: 'Autres', custom: true
    });
    setCustom({ name: '', kcal: '', p: '', c: '', f: '' });
    toast('Aliment ajouté (valeurs pour 100 g).');
  }

  async function removeCustom() {
    if (food?.custom && (await askConfirm('Supprimer cet aliment personnalisé ?'))) {
      await db.foods.delete(food.id);
      setFoodId('');
      toast('Aliment supprimé.');
    }
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Ajouter un aliment ({foods?.length || 0} disponibles)</p>

      <input className={input} placeholder="Rechercher un aliment" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher un aliment" />
      <div className="flex gap-2">
        <select className={input} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Catégorie">
          <option value="">Toutes les catégories</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <label className="flex items-center gap-2 text-xs text-zinc-400">
        <input type="checkbox" checked={onlyHalal} onChange={(e) => setOnlyHalal(e.target.checked)} />
        Seulement les aliments halal confirmés
      </label>

      <ul className="max-h-64 overflow-y-auto space-y-1" aria-label="Résultats">
        {shown.map((f) => (
          <li key={f.id}>
            <button
              onClick={() => setFoodId(String(f.id))}
              aria-pressed={food?.id === f.id}
              className={`w-full text-left rounded-lg border p-2 text-sm ${food?.id === f.id ? 'border-apex bg-black' : 'border-line'}`}
            >
              <span className="block">
                {f.favorite ? '★ ' : ''}{f.name}
                <span className="text-xs text-zinc-500"> {f.halal === 'oui' ? '· ✓ halal' : '· à vérifier'}</span>
              </span>
              <span className="block text-xs text-zinc-500">
                {f.kcal} kcal · P {f.p} · G {f.c} · L {f.f} (100 g)
              </span>
            </button>
          </li>
        ))}
        {filtered.length === 0 && <li className="text-sm text-zinc-500">Aucun aliment trouvé.</li>}
        {filtered.length > shown.length && (
          <li className="text-xs text-zinc-500">{filtered.length - shown.length} autre(s) : précisez la recherche.</li>
        )}
      </ul>

      <div className="flex gap-2">
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Quantité (g)</label>
          <input type="number" inputMode="decimal" className={input} value={grams} onChange={(e) => setGrams(Number(e.target.value))} />
        </div>
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Repas</label>
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      </div>

      {food && grams > 0 && (
        <p className="text-sm">
          <b>{food.name}</b> : {Math.round(food.kcal * k)} kcal · P {r1(food.p * k)} g · G {r1(food.c * k)} g · L {r1(food.f * k)} g
        </p>
      )}

      <div className="flex gap-2">
        <button onClick={add} disabled={!food || !(grams > 0)} className="flex-1 p-3 bg-apex text-white font-bold disabled:opacity-40">
          Ajouter au journal
        </button>
        <button onClick={toggleFav} disabled={!food} className="px-4 rounded-lg border border-line disabled:opacity-40" aria-label="Favori">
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
            {[['kcal', 'kcal'], ['p', 'Prot.'], ['c', 'Gluc.'], ['f', 'Lip.']].map(([key, l]) => (
              <input key={key} className={input} placeholder={l} inputMode="decimal"
                value={custom[key]} onChange={(e) => setCustom({ ...custom, [key]: e.target.value })} />
            ))}
          </div>
          <button onClick={addCustom} disabled={!custom.name.trim()} className="w-full p-2 rounded-full border border-apex text-apex font-bold disabled:opacity-40">
            Enregistrer l'aliment
          </button>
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
