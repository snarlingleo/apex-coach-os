import { useEffect, useRef, useState } from 'react';
import { db, getActiveProfileId, seedIfEmpty, requestPersistence } from './db/database';
import { seed } from './db/seedData';
import { hasPin } from './utils/pin';
import { startAutoBackup } from './utils/autoBackup';
import BottomNav from './components/layout/BottomNav';
import Banners from './components/ui/Banners';
import ReminderBanner from './components/ui/ReminderBanner';
import PinLock from './components/ui/PinLock';
import OnboardingWizard from './components/onboarding/OnboardingWizard';
import Dashboard from './pages/Dashboard';
import GymPage from './pages/GymPage';
import NutritionPage from './pages/NutritionPage';
import ShoppingPage from './pages/ShoppingPage';
import ProfilePage from './pages/ProfilePage';
import { addMissingFoods } from './utils/foodImport';

const PAGES = {
  home: Dashboard,
  gym: GymPage,
  nutrition: NutritionPage,
  shop: ShoppingPage,
  profile: ProfilePage
};

const LOCK_AFTER_MS = 5 * 60 * 1000;

export default function App() {
  const [tab, setTab] = useState('home');
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [creating, setCreating] = useState(false);
  const [locked, setLocked] = useState(() => hasPin());
  const hiddenAt = useRef(0);

  async function check() {
    const id = await getActiveProfileId();
    const p = id ? await db.profiles.get(id) : null;
    setHasProfile(Boolean(p));
    setReady(true);
  }

  useEffect(() => {
    Promise.resolve(seedIfEmpty(seed)).then(() => addMissingFoods()).catch(() => {});
    requestPersistence();
    check();
    return startAutoBackup();
  }, []);

  useEffect(() => {
    const onNew = () => setCreating(true);
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt.current = Date.now();
      } else if (hiddenAt.current && hasPin() && Date.now() - hiddenAt.current > LOCK_AFTER_MS) {
        setLocked(true);
      }
    };
    window.addEventListener('apex-new-profile', onNew);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('apex-new-profile', onNew);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tab]);

  if (!ready) return null;
  if (locked) return <PinLock onUnlock={() => setLocked(false)} />;
  if (creating) return <OnboardingWizard onDone={() => location.reload()} onCancel={() => setCreating(false)} />;
  if (!hasProfile) return <OnboardingWizard onDone={check} />;

  const Page = PAGES[tab];

  return (
    <div className="min-h-full flex flex-col">
      <main className="flex-1 p-4 pt-safe pb-24 md:ml-60 md:p-8 md:pb-8">
        <div className="max-w-5xl mx-auto">
          <Banners onGoProfile={() => setTab('profile')} />
          <ReminderBanner onNavigate={setTab} />
          <BackupReminder />
          <div key={tab} className="page-enter">
            <Page onNavigate={setTab} />
          </div>
        </div>
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
