import { GOALS } from '../../utils/coachEngine';
import { weeklyTrend } from '../../utils/weightLog';
import { calorieAdvice } from '../../utils/bodyStats';

export default function CalorieAdvice({ profile, weights, kcal }) {
  const trend = weeklyTrend(weights);
  const advice = calorieAdvice(GOALS[profile.goal]?.delta, trend);

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-1">
      <p className="text-sm text-zinc-400">Ajustement calorique</p>
      {!advice && (
        <p className="text-sm text-zinc-500">
          Il faut au moins 4 pesées réparties sur 14 jours pour estimer votre tendance.
        </p>
      )}
      {advice && (
        <>
          <p className="text-sm">
            Tendance : {advice.trend >= 0 ? '+' : ''}{advice.trend.toFixed(2)} kg/semaine
            <span className="text-zinc-500"> (attendu : {advice.expected >= 0 ? '+' : ''}{advice.expected.toFixed(2)})</span>
          </p>
          {Math.abs(advice.adj) < 100 ? (
            <p className="text-sm text-apex">Votre évolution est cohérente avec votre objectif : gardez {kcal} kcal.</p>
          ) : (
            <p className="text-sm text-apex">
              Piste : {advice.adj > 0 ? '+' : ''}{advice.adj} kcal par jour, soit environ {kcal + advice.adj} kcal.
            </p>
          )}
          <p className="text-xs text-zinc-500">
            Estimation indicative (7700 kcal par kg). Appliquez-la manuellement en changeant votre objectif ou vos portions, et laissez 2 semaines pour juger.
          </p>
        </>
      )}
    </section>
  );
}
