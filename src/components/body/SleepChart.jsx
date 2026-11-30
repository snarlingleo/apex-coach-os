import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { db } from '../../db/database';
import { sleepPerformance } from '../../utils/bodyStats';

export default function SleepChart({ profileId }) {
  const data = useLiveQuery(async () => {
    const recs = await db.recoveries.where('profileId').equals(profileId).toArray();
    return recs
      .filter((r) => r.sleepHours)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((r) => ({ date: r.date, h: r.sleepHours, rhr: r.rhr }));
  }, [profileId]);

  const perf = useLiveQuery(() => sleepPerformance(profileId), [profileId]);

  const withRhr = (data || []).filter((d) => d.rhr);
  const avgRhr = withRhr.length ? Math.round(withRhr.reduce((a, d) => a + d.rhr, 0) / withRhr.length) : null;
  const avgSleep = data?.length ? (data.reduce((a, d) => a + d.h, 0) / data.length).toFixed(1) : null;

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-2">
      <p className="text-sm text-zinc-400">Sommeil (Zepp, 14 dernières nuits)</p>
      {(!data || data.length === 0) && (
        <p className="text-sm text-zinc-500">Importez un CSV Zepp dans l'onglet Profil pour voir le graphique.</p>
      )}
      {data?.length > 0 && (
        <>
          <div style={{ width: '100%', height: 180 }}>
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid stroke="#1f1f1f" />
                <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#71717a" tick={{ fontSize: 10 }} domain={[0, 10]} />
                <Tooltip contentStyle={{ background: '#0d0d0d', border: '1px solid #1f1f1f' }} />
                <ReferenceLine y={7} stroke="#71717a" strokeDasharray="4 4" />
                <Bar dataKey="h" name="Heures" fill="#c6ff00" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-zinc-400">
            Moyenne : {avgSleep} h{avgRhr ? ` · Fréquence cardiaque au repos moyenne : ${avgRhr} bpm` : ''}
          </p>
        </>
      )}
      {perf && (
        <p className="text-xs text-zinc-300">
          Volume moyen par séance : {perf.good.avg} kg après 7 h ou plus ({perf.good.n} séances), contre {perf.low.avg} kg
          après moins de 7 h ({perf.low.n} séances). Simple corrélation, pas une preuve.
        </p>
      )}
    </section>
  );
}
