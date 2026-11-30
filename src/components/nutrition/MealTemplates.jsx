import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import ConfirmButton from '../ui/ConfirmButton';
import { askText, toast } from '../../utils/notify';

export default function MealTemplates({ meals, onAdd }) {
  const templates = useLiveQuery(() => db.templates.toArray(), []);

  async function save() {
    if (!meals.length) return;
    const name = await askText('Nom du repas type');
    if (!name || !name.trim()) return;
    await db.templates.add({
      name: name.trim(),
      items: meals.map((m) => ({ name: m.name, category: m.category, kcal: m.kcal, p: m.p, c: m.c, f: m.f }))
    });
    toast('Repas type enregistré.');
  }

  async function use(t) {
    for (const it of t.items) await onAdd({ ...it });
    toast(`« ${t.name} » ajouté au journal.`);
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-center gap-2">
        <p className="text-sm text-zinc-400">Repas types</p>
        <button
          onClick={save}
          disabled={!meals.length}
          className="text-xs px-3 py-1 rounded-lg border border-apex text-apex disabled:opacity-40"
        >
          Enregistrer la journée affichée
        </button>
      </div>
      {templates?.length === 0 && (
        <p className="text-sm text-zinc-500">Enregistrez une journée pour la réutiliser en un clic.</p>
      )}
      <ul className="space-y-2 text-sm">
        {templates?.map((t) => (
          <li key={t.id} className="flex justify-between items-center gap-2">
            <span className="flex-1">
              {t.name}
              <span className="text-xs text-zinc-500"> · {Math.round(t.items.reduce((a, i) => a + i.kcal, 0))} kcal</span>
            </span>
            <button onClick={() => use(t)} className="text-xs text-apex">Ajouter</button>
            <ConfirmButton onConfirm={() => db.templates.delete(t.id)} message="Supprimer ce repas type ?" />
          </li>
        ))}
      </ul>
    </section>
  );
}
