import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { AISLES, aggregate, fmtQty, load, save, shareText } from '../../utils/shopping';
import NumField from '../ui/NumField';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function ShoppingList({ profileId }) {
  const plans = useLiveQuery(
    () => db.plans.where('profileId').equals(profileId).toArray(),
    [profileId]
  );
  const [manual, setManual] = useState(() => load('shopManual', []));
  const [done, setDone] = useState(() => load('shopDone', {}));
  const [prices, setPrices] = useState(() => load('prices', {}));
  const [budget, setBudget] = useState(() => Number(localStorage.getItem('shopBudget')) || 0);
  const [name, setName] = useState('');
  const [aisle, setAisle] = useState(AISLES[0]);
  const [qty, setQty] = useState('');
  const [msg, setMsg] = useState('');

  const planned = aggregate(plans || []).map((l) => ({
    key: l.key,
    name: l.name,
    aisle: l.aisle,
    qtyLabel: fmtQty(l.qty, l.unit),
    manual: false
  }));
  const manualLines = manual.map((m) => ({
    key: `manual-${m.id}`,
    name: m.name,
    aisle: m.aisle,
    qtyLabel: m.qty,
    manual: true,
    id: m.id
  }));
  const lines = [...planned, ...manualLines];

  const total = lines.reduce((s, l) => s + (Number(String(prices[l.key] ?? '').replace(',', '.')) || 0), 0);
  const over = budget > 0 && total > budget;

  function updateManual(next) {
    setManual(next);
    save('shopManual', next);
  }

  function addManual() {
    const n = name.trim();
    if (!n) return;
    updateManual([...manual, { id: Date.now(), name: n, aisle, qty: qty.trim() }]);
    setName('');
    setQty('');
  }

  function toggle(key) {
    const next = { ...done, [key]: !done[key] };
    setDone(next);
    save('shopDone', next);
  }

  function setPrice(key, v) {
    const next = { ...prices, [key]: v };
    setPrices(next);
    save('prices', next);
  }

  function saveBudget(v) {
    setBudget(v);
    localStorage.setItem('shopBudget', String(v));
  }

  function uncheckAll() {
    setDone({});
    save('shopDone', {});
  }

  async function copy() {
    const text = shareText(lines, done);
    try {
      await navigator.clipboard.writeText(text);
      setMsg('Liste copiée.');
    } catch {
      setMsg('Copie impossible sur cet appareil. Utilisez « Partager ».');
    }
  }

  async function share() {
    try {
      await navigator.share({ title: 'Liste de courses', text: shareText(lines, done) });
    } catch {
      /* annulé par l'utilisateur */
    }
  }

  return (
    <div className="space-y-4">
      <section className="bg-card border border-line rounded-xl p-4 space-y-3">
        <p className="text-sm text-zinc-400">Ajouter un article</p>
        <input className={input} placeholder="Article" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex gap-2">
          <input className={input} placeholder="Quantité (facultatif)" value={qty} onChange={(e) => setQty(e.target.value)} />
          <select className={input} value={aisle} onChange={(e) => setAisle(e.target.value)}>
            {AISLES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <button onClick={addManual} disabled={!name.trim()} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
          Ajouter à la liste
        </button>
      </section>

      <section className="bg-card border border-line rounded-xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <p className="text-sm text-zinc-400">Liste de courses</p>
          <button onClick={uncheckAll} className="text-xs text-zinc-400">Tout décocher</button>
        </div>

        {lines.length === 0 && (
          <p className="text-sm text-zinc-500">Ajoutez des repas au planning ou des articles manuels.</p>
        )}

        {AISLES.map((a) => {
          const list = lines.filter((l) => l.aisle === a);
          if (!list.length) return null;
          return (
            <div key={a}>
              <p className="text-xs text-zinc-500 mb-1 uppercase">{a}</p>
              <ul className="space-y-2 text-sm">
                {list.map((l) => (
                  <li key={l.key} className="flex items-center gap-2">
                    <input type="checkbox" checked={!!done[l.key]} onChange={() => toggle(l.key)} />
                    <span className={`flex-1 ${done[l.key] ? 'line-through text-zinc-600' : ''}`}>
                      {l.name}
                      {l.qtyLabel && <span className="text-zinc-500"> · {l.qtyLabel}</span>}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="€"
                      value={prices[l.key] ?? ''}
                      onChange={(e) => setPrice(l.key, e.target.value)}
                      className="w-20 bg-black border border-line rounded p-1 text-white text-right"
                    />
                    {l.manual && (
                      <button
                        onClick={() => updateManual(manual.filter((m) => m.id !== l.id))}
                        className="text-red-400 text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}

        <div className="border-t border-line pt-3 space-y-2">
          <p className="text-right font-bold">Total estimé : {total.toFixed(2)} €</p>
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 flex-1">Budget de la semaine (€, 0 = aucun)</label>
            <div className="w-28">
              <NumField className={input} value={budget} min={0} max={10000} onCommit={saveBudget} />
            </div>
          </div>
          {budget > 0 && (
            <p className={`text-sm ${over ? 'text-red-400' : 'text-apex'}`}>
              {over
                ? `Budget dépassé de ${(total - budget).toFixed(2)} €.`
                : `Il reste ${(budget - total).toFixed(2)} € sur le budget.`}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button onClick={copy} disabled={!lines.length} className="flex-1 p-2 rounded-lg border border-line text-sm disabled:opacity-40">
            Copier la liste
          </button>
          {typeof navigator !== 'undefined' && navigator.share && (
            <button onClick={share} disabled={!lines.length} className="flex-1 p-2 rounded-lg border border-line text-sm disabled:opacity-40">
              Partager
            </button>
          )}
        </div>
        {msg && <p className="text-xs text-apex">{msg}</p>}
      </section>
    </div>
  );
}
