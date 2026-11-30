import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getActiveProfileId } from '../../db/database';
import { pendingReminders, getReminders, notifyOnce } from '../../utils/reminders';

export default function ReminderBanner({ onNavigate }) {
  const profile = useLiveQuery(async () => {
    const id = await getActiveProfileId();
    return id ? db.profiles.get(id) : null;
  }, []);
  const [items, setItems] = useState([]);
  const [hidden, setHidden] = useState([]);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    async function refresh() {
      const list = await pendingReminders(profile);
      if (!alive) return;
      setItems(list);
      if (getReminders().notify) list.forEach(notifyOnce);
    }
    refresh();
    const t = setInterval(refresh, 60000);
    const v = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', v);
    return () => {
      alive = false;
      clearInterval(t);
      document.removeEventListener('visibilitychange', v);
    };
  }, [profile?.id, profile?.days]);

  const shown = items.filter((i) => !hidden.includes(i.kind));
  if (!shown.length) return null;

  return (
    <div className="space-y-2 mb-3">
      {shown.map((i) => (
        <div key={i.kind} className="bg-card border border-line rounded-lg p-3 text-sm flex items-center justify-between gap-2">
          <span className="text-zinc-300">{i.text}</span>
          <span className="flex gap-2">
            <button onClick={() => onNavigate(i.tab)} className="px-3 py-1 rounded bg-apex text-black font-bold">Ouvrir</button>
            <button onClick={() => setHidden([...hidden, i.kind])} className="text-zinc-500">✕</button>
          </span>
        </div>
      ))}
    </div>
  );
}
