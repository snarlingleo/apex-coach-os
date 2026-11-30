import { useState } from 'react';
import { exportSetsCsv, exportMealsCsv, exportWeightsCsv, exportMeasuresCsv } from '../../utils/csvExport';

export default function CsvExport({ profileId }) {
  const [msg, setMsg] = useState('');

  const run = (label, fn) => async () => {
    const n = await fn();
    setMsg(n ? `${label} : ${n} ligne(s) exportée(s).` : `${label} : aucune donnée à exporter.`);
  };

  const btn = 'p-3 rounded-lg border border-line text-sm';
  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Export CSV (tableur)</p>
      <div className="grid grid-cols-2 gap-2">
        <button className={btn} onClick={run('Séries', () => exportSetsCsv(profileId))}>Séries</button>
        <button className={btn} onClick={run('Repas', () => exportMealsCsv(profileId))}>Repas</button>
        <button className={btn} onClick={run('Poids', () => exportWeightsCsv())}>Poids</button>
        <button className={btn} onClick={run('Mensurations', () => exportMeasuresCsv(profileId))}>Mensurations</button>
      </div>
      {msg && <p className="text-xs text-apex">{msg}</p>}
      <p className="text-xs text-zinc-500">Les CSV servent à l'analyse. Pour restaurer vos données, utilisez la sauvegarde JSON.</p>
    </section>
  );
}
