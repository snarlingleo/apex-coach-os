import { dayKey } from '../../utils/dateUtils';
import { shiftDay, labelDay } from '../../utils/nutritionStats';

export default function DayNav({ day, onChange }) {
  const today = dayKey();
  return (
    <div className="flex items-center justify-between bg-card border border-line rounded-xl p-2">
      <button onClick={() => onChange(shiftDay(day, -1))} className="px-4 py-2 text-lg">←</button>
      <div className="text-center">
        <p className="text-sm capitalize">{labelDay(day)}</p>
        {day !== today && (
          <button onClick={() => onChange(today)} className="text-xs text-apex">Revenir à aujourd'hui</button>
        )}
      </div>
      <button
        onClick={() => onChange(shiftDay(day, 1))}
        disabled={day >= today}
        className="px-4 py-2 text-lg disabled:opacity-30"
      >
        →
      </button>
    </div>
  );
}
