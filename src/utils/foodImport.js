import { db } from '../db/database';
import { CATALOG } from '../db/foodCatalog';

// Ajoute les aliments du catalogue absents de la base (comparaison sur le nom)
export async function addMissingFoods() {
  const have = new Set((await db.foods.toArray()).map((f) => f.name.toLowerCase()));
  const toAdd = CATALOG.filter((f) => !have.has(f.name.toLowerCase()));
  if (toAdd.length) await db.foods.bulkAdd(toAdd);
  return toAdd.length;
}
