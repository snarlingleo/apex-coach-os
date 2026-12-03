import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../db/database';
import { calcTargets, formScore, formLabel, rhrPenalty, GOALS } from '../utils/coachEngine';
import { dayKey } from '../utils/dateUtils';
import { getWeights } from '../utils/weightLog';
import WeightChart from '../components/charts/WeightChart';
import CalorieAdvice from '../components/body/CalorieAdvice';
import SleepChart from '../components/body/SleepChart';
import WeeklyReview from '../components/tracking/WeeklyReview';
import GoalsCard from '../components/tracking/GoalsCard';
import StreakBadges from '../components/tracking/StreakBadges';
import MonthCalendar from '../components/tracking/MonthCalendar';
import TodaySummary from '../components/tracking/TodaySummary';
import TodayWorkout from '../components/tracking/TodayWorkout';
import ProgressionCard from '../components/tracking/ProgressionCard';
import XpCard from '../components/tracking/XpCard';

const Scale = ({ label, value, onChange }) => (
  <div className="mb-3">
    <div className="flex justify-between text-sm text-zinc-400">
      <span>{label}</span>
      <span>{value}/5</span>
    </div>
    <input
      type="range"
      min="1"
      max="5"
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full"
    />
  </div>
);

export default function Dashboard({ onNavigate }) {
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  });
  const [state, setState] = useState({ sleep: 3, soreness: 3, stress: 3 });
  const [loaded, setLoaded] = useState(false);
  const profileId = profile?.id;

  const hr = useLiveQuery(async () => {
    if (!profileId) return null;
    const recs = await db.recoveries.where('profileId').equals(profileId).toArray();
    const withHr = recs.filter((r) => r.rhr).sort((a, b) => a.date.localeCompare(b.date));
    if (!withHr.length) return null;
    const today = withHr.find((r) => r.date === dayKey());
    const past = withHr.filter((r) => r.date !== dayKey()).slice(-14);
    if (!today || past.length < 3) return { today: today?.rhr || null, base: null };
    const base = past.reduce((a, r) => a + r.rhr, 0) / past.length;
    return { today: today.rhr, base: Math.round(base) };
  }, [profileId]);

  useEffect(() => {
    if (!profileId) return;
    (async () => {
      const rec = await db.recoveries
        .where('profileId').equals(profileId)
        .filter((r) => r.date === dayKey())
        .first();
      if (rec) {
        setState((s) => ({
          sleep: rec.sleep ?? s.sleep,
          soreness: rec.soreness ?? s.soreness,
          stress: rec.stress ?? s.stress
        }));
      }
      setLoaded(true);
    })();
  }, [profileId]);

  useEffect(() => {
    if (!loaded || !profileId) return;
    (async () => {
      const rec = await db.recoveries
        .where('profileId').equals(profileId)
        .filter((r) => r.date === dayKey())
        .first();
      if (rec) await db.recoveries.update(rec.id, state);
      else await db.recoveries.add({ profileId, date: dayKey(), ...state });
    })();
  }, [state, loaded, profileId]);

  if (!profile) return null;

  const t = calcTargets(profile);
  const score = formScore({ ...state, rhr: hr?.today, rhrBase: hr?.base });
  const penalty = rhrPenalty(hr?.today, hr?.base);
  const up = (k) => (v) => setState((s) => ({ ...s, [k]: v }));
  const weights = getWeights();

  return (
    <div className="grid gap-4 lg:grid-cols-2 items-start">
      <h1 className="text-2xl font-black lg:col-span-2">
        Bonjour, <span className="text-apex">{profile.name}</span> 💪
      </h1>

      <div className="lg:col-span-2">
        <TodayWorkout profile={profile} onNavigate={onNavigate} />
      </div>
      <div className="lg:col-span-2">
        <ProgressionCard profile={profile} />
      </div>
      <div className="lg:col-span-2">
        <XpCard profile={profile} />
      </div>

      <TodaySummary profile={profile} />

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400">Score de forme</p>
        <p className="text-4xl font-black text-apex">{score}<span className="text-base text-zinc-400">/100</span></p>
        <p className="text-sm mb-1">{formLabel(score)}</p>
        {hr?.today && (
          <p className="text-xs text-zinc-500 mb-3">
            Fréquence cardiaque au repos : {hr.today} bpm
            {hr.base ? ` (habituel : ${hr.base} bpm)` : ' (moyenne habituelle disponible après 3 jours de données)'}
            {penalty > 0 ? ` · −${penalty} points` : ''}
          </p>
        )}
        <Scale label="Sommeil" value={state.sleep} onChange={up('sleep')} />
        <Scale label="Courbatures" value={state.soreness} onChange={up('soreness')} />
        <Scale label="Stress" value={state.stress} onChange={up('stress')} />
      </section>

      <section className="bg-card border border-line rounded-xl p-4">
        <p className="text-sm text-zinc-400">Objectif : {GOALS[profile.goal]?.label}</p>
        <p className="text-4xl font-black mt-1">{t.kcal} <span className="text-base text-zinc-400">kcal / jour</span></p>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <div className="bg-black rounded-lg p-2"><p className="text-xl font-bold">{t.p} g</p><p className="text-xs text-zinc-500">Protéines</p></div>
          <div className="bg-black rounded-lg p-2"><p className="text-xl font-bold">{t.c} g</p><p className="text-xs text-zinc-500">Glucides</p></div>
          <div className="bg-black rounded-lg p-2"><p className="text-xl font-bold">{t.f} g</p><p className="text-xs text-zinc-500">Lipides</p></div>
        </div>
        <p className="text-xs text-zinc-500 mt-3">Dépense estimée : {t.tdee} kcal</p>
      </section>

      <StreakBadges profileId={profile.id} />
      <WeeklyReview profile={profile} targets={t} />
      <GoalsCard profile={profile} weights={weights} />
      <MonthCalendar profileId={profile.id} />
      <WeightChart data={weights} />
      <CalorieAdvice profile={profile} weights={weights} kcal={t.kcal} />
      <div className="lg:col-span-2">
        <SleepChart profileId={profile.id} />
      </div>
    </div>
  );
}
