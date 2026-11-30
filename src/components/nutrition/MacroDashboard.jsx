const Bar = ({ label, value, target }) => {
  const pct = Math.min(100, target ? Math.round((value / target) * 100) : 0);
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm text-zinc-400">
        <span>{label}</span>
        <span>{Math.round(value)} / {target} g</span>
      </div>
      <div className="h-2 bg-black rounded-full overflow-hidden">
        <div className="h-full bg-apex" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default function MacroDashboard({ totals, targets }) {
  return (
    <section className="bg-card border border-line rounded-xl p-4">
      <p className="text-sm text-zinc-400">Aujourd'hui</p>
      <p className="text-3xl font-black mb-3">
        {Math.round(totals.kcal)} <span className="text-base text-zinc-400">/ {targets.kcal} kcal</span>
      </p>
      <Bar label="Protéines" value={totals.p} target={targets.p} />
      <Bar label="Glucides" value={totals.c} target={targets.c} />
      <Bar label="Lipides" value={totals.f} target={targets.f} />
    </section>
  );
}
