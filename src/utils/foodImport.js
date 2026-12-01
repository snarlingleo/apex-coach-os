import { db } from '../db/database';
import { CATALOG } from '../db/foodCatalog';

const L = 'Œufs et produits laitiers';
const LEG = 'Légumineuses et végétal';
const SEED_CAT = {
  'Blanc de poulet (cru)': 'Viandes', 'Dinde (escalope, crue)': 'Viandes', 'Bœuf haché 5 % (cru)': 'Viandes',
  'Thon au naturel': 'Poissons', 'Saumon (cru)': 'Poissons',
  'Œufs': L, 'Skyr nature': L, 'Fromage blanc 0 %': L, 'Lait demi-écrémé': L,
  'Riz basmati (cru)': 'Féculents', 'Flocons d’avoine': 'Féculents', 'Pâtes complètes (crues)': 'Féculents',
  'Pommes de terre': 'Féculents', 'Patate douce': 'Féculents', 'Pain complet': 'Féculents',
  'Lentilles (crues)': LEG, 'Pois chiches (cuits)': LEG,
  'Banane': 'Fruits', 'Pomme': 'Fruits',
  'Amandes': 'Oléagineux et graines', 'Beurre de cacahuète': 'Oléagineux et graines',
  'Huile d’olive': 'Huiles et sauces', 'Brocoli': 'Légumes'
};

// Ajoute les aliments du catalogue absents de la base (comparaison sur le nom)
// et renseigne la catégorie des aliments d'origine
export async function addMissingFoods() {
  const existing = await db.foods.toArray();
  for (const f of existing) {
    if (!f.cat && SEED_CAT[f.name]) await db.foods.update(f.id, { cat: SEED_CAT[f.name] });
  }
  const have = new Set(existing.map((f) => f.name.toLowerCase()));
  const toAdd = CATALOG.filter((f) => !have.has(f.name.toLowerCase()));
  if (toAdd.length) await db.foods.bulkAdd(toAdd);
  return toAdd.length;
}
