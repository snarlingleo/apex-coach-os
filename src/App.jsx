import { useEffect, useState } from 'react';
import { db, getActiveProfileId, seedIfEmpty, requestPersistence } from './db/database';
import { seed } from './db/seedData';
import BottomNav from './components/layout/BottomNav';
import Banners from './components/ui/Banners';
import ReminderBanner from './components/ui/ReminderBanner';
import OnboardingWizard from './components/onboarding/OnboardingWizard';
import Dashboard from './pages/Dashboard';
import GymPage from './pages/GymPage';
import NutritionPage from './pages/NutritionPage';
import ShoppingPage from './pages/ShoppingPage';
import ProfilePage from './pages/ProfilePage';

const PAGES = {
  home: Dashboard,
  gym: GymPage,
  nutrition: NutritionPage,
  shop: ShoppingPage,
  profile: ProfilePage
};

export default function App() {
  const [tab, setTab] = useState('home');
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  async function check() {
    const id = await getActiveProfileId();
    const p = id ? await db.profiles.get(id) : null;
    setHasProfile(Boolean(p));
    setReady(true);
  }

  useEffect(() => {
    seedIfEmpty(seed);
    requestPersistence();
    check();
  }, []);

  if (!ready) return null;
  if (!hasProfile) return <OnboardingWizard onDone={check} />;

  const Page = PAGES[tab];

  return (
    <div className="min-h-full flex flex-col">
      <main className="flex-1 p-4 pt-safe pb-24">
        <Banners onGoProfile={() => setTab('profile')} />
        <ReminderBanner onNavigate={setTab} />
        <Page />
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
