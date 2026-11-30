import { useState } from 'react';

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

export function platesPerSide(target, bar = 20) {
  let rest = (target - bar) / 2;
  if (rest < 0) return null;
  const out = [];
  for (const p of PLATES) {
    while (rest + 1e-9 >= p) {
      out.push(p);
      rest -= p;
    }
  }
  return { plates: out, left: Math.round(rest * 100) / 100 };
}

export default function PlateCalculator() {
  const [target, setTarget] = useState(60);
  const [bar, setBar] = useState(20);
  const res = platesPerSide(target, bar);

  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400 mb-2">Calculateur de disques</p>
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Charge totale (kg)</label>
          <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))}
            className="w-full bg-black border border-line rounded-lg p-2 text-white" />
        </div>
        <div className="flex-1">
          <label className="text-xs text-zinc-500">Barre (kg)</label>
          <input type="number" value={bar} onChange={(e) => setBar(Number(e.target.value))}
            className="w-full bg-black border border-line rounded-lg p-2 text-white" />
        </div>
      </div>
      <p className="mt-3 text-sm">
        {!res
          ? 'Charge inférieure à la barre.'
          : res.plates.length === 0
          ? 'Barre seule.'
          : `Par côté : ${res.plates.join(' + ')} kg`}
      </p>
      {res && res.left > 0 && (
        <p className="text-xs text-zinc-500">Reste non réalisable : {res.left} kg par côté.</p>
      )}
    </section>
  );
}
