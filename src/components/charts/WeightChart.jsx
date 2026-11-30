import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { withMovingAverage } from '../../utils/weightLog';

export default function WeightChart({ data }) {
  const points = withMovingAverage(data);
  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400 mb-2">Évolution du poids (kg)</p>
      {points.length < 2 ? (
        <p className="text-sm text-zinc-500">Enregistrez au moins 2 pesées pour afficher la courbe.</p>
      ) : (
        <>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={points}>
                <CartesianGrid stroke="#1f1f1f" />
                <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line name="Pesée" type="monotone" dataKey="kg" stroke="#71717a" strokeWidth={1} dot />
                <Line name="Moyenne 7 jours" type="monotone" dataKey="avg" stroke="#c6ff00" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-zinc-500 mt-1">La moyenne sur 7 jours lisse les variations liées à l'eau et à la digestion.</p>
        </>
      )}
    </section>
  );
}
