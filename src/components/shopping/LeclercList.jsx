import { useState } from 'react';
import { recipes } from '../../db/recipes';

const loadPrices = () => {
  try { return JSON.parse(localStorage.getItem('prices')) || {}; } catch { return {}; }
};

export default function LeclercList() {
  const [picked, setPicked] = useState([]);
  const [prices, setPrices] = useState(loadPrices);
  const [done, setDone] = useState({});

  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));

  const items = [...new Set(recipes.filter((r) => picked.includes(r.name)).flatMap((r) => r.items))];

  const setPrice = (item, v) => {
    const next = { ...prices, [item]: v };
    setPrices(next);
    localStorage.setItem('prices', JSON.stringify(next));
  };

  const total = items.reduce((s, i) => s + (Number(prices[i]) || 0), 0);

  return (
    <div className="space-y-4">
      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Repas de la semaine</p>
        {recipes.map((r) => (
          <label key={r.name} className="flex items-center gap-2 py-1 text-sm">
            <input type="checkbox" checked={picked.includes(r.name)} onChange={() => toggle(r.name)} />
            {r.name}
          </label>
        ))}
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400 mb-2">Liste de courses</p>
        {items.length === 0 && <p className="text-sm text-zinc-500">Sélectionnez des repas.</p>}
        <ul className="space-y-2 text-sm">
          {items.map((i) => (
            <li key={i} className="flex items-center gap-2">
              <input type="checkbox" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} />
              <span className={`flex-1 ${done[i] ? 'line-through text-zinc-600' : ''}`}>{i}</span>
              <input type="number" step="0.01" placeholder="€" value={prices[i] ?? ''}
                onChange={(e) => setPrice(i, e.target.value)}
                className="w-20 bg-black border border-line rounded p-1 text-white text-right" />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right font-bold">Total estimé : {total.toFixed(2)} €</p>
      </section>
    </div>
  );
}
