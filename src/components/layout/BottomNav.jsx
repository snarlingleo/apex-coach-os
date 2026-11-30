import { Home, Dumbbell, Apple, ShoppingCart, User } from 'lucide-react';

const TABS = [
  { id: 'home', label: 'Accueil', Icon: Home },
  { id: 'gym', label: 'Salle', Icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', Icon: Apple },
  { id: 'shop', label: 'Courses', Icon: ShoppingCart },
  { id: 'profile', label: 'Profil', Icon: User }
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav aria-label="Navigation principale" className="fixed bottom-0 inset-x-0 bg-black border-t border-line pb-safe">
      <ul className="flex">
        {TABS.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <li key={id} className="flex-1">
              <button
                onClick={() => onChange(id)}
                aria-current={on ? 'page' : undefined}
                className={`relative w-full flex flex-col items-center py-2 text-xs ${on ? 'text-apex font-bold' : 'text-zinc-500'}`}
              >
                {on && <span className="absolute top-0 h-0.5 w-10 bg-apex rounded-full" />}
                <Icon size={22} strokeWidth={on ? 2.6 : 1.8} aria-hidden="true" />
                <span className="mt-1">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
