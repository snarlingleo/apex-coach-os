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
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 inset-x-0 bg-black border-t border-line pb-safe md:top-0 md:right-auto md:w-60 md:border-t-0 md:border-r md:pb-0"
    >
      <p className="hidden md:block px-6 pt-6 pb-4 text-lg font-black text-apex tracking-wide">APEX COACH OS</p>
      <ul className="flex md:flex-col md:gap-1 md:px-3">
        {TABS.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <li key={id} className="flex-1 md:flex-none">
              <button
                onClick={() => onChange(id)}
                aria-current={on ? 'page' : undefined}
                className={`relative w-full flex flex-col items-center py-2 text-xs md:flex-row md:gap-3 md:px-4 md:py-3 md:text-sm md:rounded-xl md:justify-start ${
                  on ? 'text-apex font-bold md:bg-card' : 'text-zinc-500 md:hover:bg-card'
                }`}
              >
                {on && <span className="absolute top-0 h-0.5 w-10 bg-apex rounded-full md:hidden" />}
                <Icon size={22} strokeWidth={on ? 2.6 : 1.8} aria-hidden="true" />
                <span className="mt-1 md:mt-0">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
