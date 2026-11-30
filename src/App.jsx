import { useEffect, useState } from 'react';
import { seedIfEmpty, requestPersistence } from './db/database';
import { seed } from './db/seedData';
import BottomNav from './components/layout/BottomNav';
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

  useEffect(() => {
    seedIfEmpty(seed);
    requestPersistence();
  }, []);

  const Page = PAGES[tab];

  return (
    <div className="min-h-full flex flex-col">
      <main className="flex-1 p-4 pt-safe pb-24">
        <Page />
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
