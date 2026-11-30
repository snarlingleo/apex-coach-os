import { useLiveQuery } from 'dexie-react-hooks';
import { getActiveProfileId } from '../db/database';
import WeekPlanner from '../components/shopping/WeekPlanner';
import ShoppingList from '../components/shopping/ShoppingList';

export default function ShoppingPage() {
  const profileId = useLiveQuery(() => getActiveProfileId(), []);

  if (!profileId) return null;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-apex">Courses</h1>
      <WeekPlanner profileId={profileId} />
      <ShoppingList profileId={profileId} />
    </div>
  );
}
