import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function WeightChart({ data }) {
  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400 mb-2">Évolution du poids (kg)</p>
      {data.length < 2 ? (
        <p className="text-sm text-zinc-500">Enregistrez au moins 2 pesées pour afficher la courbe.</p>
      ) : (
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid stroke="#1f1f1f" />
              <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={['dataMin - 1', 'dataMax + 1']} />
              <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} />
              <Line type="monotone" dataKey="kg" stroke="#c6ff00" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
