import { recipes } from '../db/recipes';

export const AISLES = [
  'Fruits et légumes', 'Viandes et poissons', 'Produits frais', 'Boulangerie',
  'Épicerie', 'Surgelés', 'Boissons', 'Hygiène et maison', 'Autre'
];
export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Additionne les ingrédients du planning (même produit et même unité = une seule ligne)
export function aggregate(plans) {
  const map = {};
  for (const p of plans) {
    const r = recipes.find((x) => x.name === p.recipe);
    if (!r) continue;
    const mult = p.portions || 1;
    for (const ing of r.ingredients) {
      const key = `${ing.name}|${ing.unit}`;
      if (!map[key]) map[key] = { key, name: ing.name, unit: ing.unit, aisle: ing.aisle, qty: 0 };
      map[key].qty += ing.qty * mult;
    }
  }
  return Object.values(map);
}

export function fmtQty(qty, unit) {
  if (unit === 'g' && qty >= 1000) return `${Math.round(qty / 10) / 100} kg`;
  if (unit === 'ml' && qty >= 1000) return `${Math.round(qty / 10) / 100} L`;
  const n = Math.round(qty * 10) / 10;
  if (unit === 'pièce') return `${n} pièce${n > 1 ? 's' : ''}`;
  return `${n} ${unit}`;
}

// Texte à partager : articles non cochés, groupés par rayon
export function shareText(lines, done) {
  const out = ['Liste de courses'];
  for (const aisle of AISLES) {
    const list = lines.filter((l) => l.aisle === aisle && !done[l.key]);
    if (!list.length) continue;
    out.push('', aisle.toUpperCase());
    for (const l of list) out.push(`- ${l.name}${l.qtyLabel ? ` : ${l.qtyLabel}` : ''}`);
  }
  return out.join('\n');
}
