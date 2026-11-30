import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { db } from '../../db/database';
import { dayKey } from '../../utils/dateUtils';
import ConfirmButton from '../ui/ConfirmButton';

const FIELDS = [
  ['waist', 'Taille'],
  ['chest', 'Poitrine'],
  ['arm', 'Bras'],
  ['thigh', 'Cuisse']
];
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

export default function MeasuresTracker({ profileId }) {
  const rows = useLiveQuery(
    () => db.measures.where('profileId').equals(profileId).toArray(),
    [profileId]
  );
  const [form, setForm] = useState({ waist: '', chest: '', arm: '', thigh: '' });
  const [key, setKey] = useState('waist');
  const [msg, setMsg] = useState('');

  const sorted = (rows || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  const series = sorted.filter((r) => r[key]).map((r) => ({ date: r.date, cm: r[key] }));

  async function save() {
    const values = {};
    for (const [k] of FIELDS) {
      const n = Number(String(form[k]).replace(',', '.'));
      if (isFinite(n) && n >= 10 && n <= 250) values[k] = n;
    }
    if (!Object.keys(values).length) {
      setMsg('Saisissez au moins une mesure en cm (entre 10 et 250).');
      return;
    }
    const today = dayKey();
    const existing = sorted.find((r) => r.date === today);
    if (existing) await db.measures.update(existing.id, values);
    else await db.measures.add({ profileId, date: today, ...values });
    setForm({ waist: '', chest: '', arm: '', thigh: '' });
    setMsg('Mensurations enregistrées.');
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Mensurations (cm)</p>
      <div className="grid grid-cols-2 gap-2">
        {FIELDS.map(([k, label]) => (
          <div key={k}>
            <label className="text-xs text-zinc-500">{label}</label>
            <input
              className={input}
              inputMode="decimal"
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <button onClick={save} className="w-full p-3 rounded-lg border border-apex text-apex font-bold">
        Enregistrer les mensurations du jour
      </button>
      {msg && <p className="text-xs text-apex">{msg}</p>}

      <select className={input} value={key} onChange={(e) => setKey(e.target.value)}>
        {FIELDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
      </select>
      {series.length < 2 ? (
        <p className="text-sm text-zinc-500">Au moins 2 mesures sont nécessaires pour la courbe.</p>
      ) : (
        <div style={{ width: '100%', height: 180 }}>
          <ResponsiveContainer>
            <LineChart data={series}>
              <CartesianGrid stroke="#1f1f1f" />
              <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={['dataMin - 1', 'dataMax + 1']} />
              <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} />
              <Line type="monotone" dataKey="cm" stroke="#c6ff00" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <ul className="space-y-1 text-xs text-zinc-400">
        {sorted.slice().reverse().slice(0, 5).map((r) => (
          <li key={r.id} className="flex justify-between items-center gap-2">
            <span className="flex-1">
              {r.date} · {FIELDS.filter(([k]) => r[k]).map(([k, l]) => `${l} ${r[k]}`).join(' · ')}
            </span>
            <ConfirmButton onConfirm={() => db.measures.delete(r.id)} message="Supprimer cette mesure ?" label="✕" />
          </li>
        ))}
      </ul>
    </section>
  );
}
