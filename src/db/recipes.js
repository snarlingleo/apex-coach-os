// tags : 'masse', 'seche', 'maintien'. budget : 1 = économique, 2 = moyen, 3 = élevé
// meal : 'b' petit-déjeuner, 'l' déjeuner, 'd' dîner, 's' collation
// ingredients : quantités pour 1 portion. Macros : estimations pour 1 portion
const F = 'Fruits et légumes';
const V = 'Viandes et poissons';
const P = 'Produits frais';
const E = 'Épicerie';
const B = 'Boulangerie';

const i = (name, qty, unit, aisle) => ({ name, qty, unit, aisle });
const g = (name, qty, aisle) => i(name, qty, 'g', aisle);
const ml = (name, qty, aisle) => i(name, qty, 'ml', aisle);
const u = (name, qty, aisle) => i(name, qty, 'pièce', aisle);

function R(name, meal, time, budget, tags, [kcal, p, c, f], ingredients) {
  return {
    name, meal, time, budget, tags, kcal, p, c, f, ingredients,
    items: ingredients.map((x) => (x.unit === 'pièce' ? `${x.qty} ${x.name}` : `${x.qty} ${x.unit} ${x.name}`))
  };
}

export const GOAL_TAG = { mass: 'masse', cut: 'seche', maintain: 'maintien' };
export const MEAL_LABEL = { b: 'Petit-déjeuner', l: 'Déjeuner et dîner', s: 'Collations' };

const LD = ['l', 'd'];
const ALL = ['masse', 'seche', 'maintien'];

export const recipes = [
  // ----- Petits-déjeuners -----
  R('Bol avoine protéiné', ['b'], 5, 1, ['masse', 'maintien'], [520, 38, 62, 12],
    [g('Flocons d’avoine', 80, E), g('Skyr nature', 200, P), u('Banane', 1, F)]),
  R('Omelette 4 œufs', ['b', 'l', 'd'], 10, 1, ALL, [420, 30, 3, 32],
    [u('Œufs', 4, P), ml('Huile d’olive', 5, E)]),
  R('Fromage blanc et amandes', ['b', 's'], 2, 1, ['seche', 'maintien'], [280, 30, 14, 12],
    [g('Fromage blanc 0 %', 250, P), g('Amandes', 20, E), u('Pomme', 1, F)]),
  R('Pancakes banane et avoine', ['b'], 15, 1, ['masse', 'maintien'], [470, 22, 66, 14],
    [u('Œufs', 2, P), u('Banane', 1, F), g('Flocons d’avoine', 60, E)]),
  R('Porridge lait et myrtilles', ['b'], 5, 1, ['seche', 'maintien'], [385, 16, 58, 8],
    [g('Flocons d’avoine', 60, E), ml('Lait demi-écrémé', 250, P), g('Myrtilles', 80, F)]),
  R('Tartines avocat et œufs', ['b'], 10, 2, ['masse', 'maintien'], [470, 21, 38, 24],
    [g('Pain complet', 80, B), g('Avocat', 80, F), u('Œufs', 2, P)]),
  R('Yaourt grec, miel et noix', ['b', 's'], 2, 2, ['seche', 'maintien'], [295, 23, 21, 14],
    [g('Yaourt grec 0 %', 200, P), g('Miel', 15, E), g('Noix', 20, E)]),
  R('Smoothie whey et banane', ['b'], 5, 2, ['masse'], [490, 38, 66, 9],
    [g('Whey (poudre)', 30, E), u('Banane', 1, F), ml('Lait demi-écrémé', 250, P), g('Flocons d’avoine', 40, E)]),
  R('Skyr, muesli et fraises', ['b'], 2, 2, ['seche', 'maintien'], [305, 26, 40, 3],
    [g('Skyr nature', 200, P), g('Muesli', 40, E), g('Fraises', 100, F)]),
  R('Œufs brouillés sur pain complet', ['b'], 10, 1, ALL, [365, 24, 28, 16],
    [u('Œufs', 3, P), g('Pain complet', 60, B)]),

  // ----- Déjeuners et dîners -----
  R('Riz, poulet et légumes', LD, 20, 2, ALL, [650, 52, 78, 12],
    [g('Riz basmati', 100, E), g('Blanc de poulet', 200, V), g('Légumes au choix', 200, F)]),
  R('Salade de thon et riz', LD, 10, 1, ['seche', 'maintien'], [480, 42, 55, 8],
    [g('Thon au naturel', 150, E), g('Riz basmati', 80, E), g('Tomates', 150, F), g('Concombre', 100, F)]),
  R('Pâtes au bœuf haché', LD, 20, 2, ['masse'], [780, 52, 90, 20],
    [g('Pâtes complètes', 120, E), g('Bœuf haché 5 %', 150, V), g('Sauce tomate', 100, E)]),
  R('Saumon, patate douce et brocoli', LD, 25, 3, ['masse', 'maintien'], [640, 40, 55, 28],
    [g('Saumon', 150, V), g('Patate douce', 250, F), g('Brocoli', 150, F)]),
  R('Curry de lentilles', LD, 30, 1, ALL, [560, 30, 85, 9],
    [g('Lentilles', 120, E), u('Oignon', 1, F), g('Tomates', 150, F), g('Riz basmati', 80, E)]),
  R('Poulet curry et riz', LD, 25, 2, ALL, [625, 51, 79, 10],
    [g('Blanc de poulet', 180, V), g('Riz basmati', 90, E), g('Crème légère', 50, P), u('Oignon', 1, F)]),
  R('Dinde sautée et quinoa', LD, 25, 2, ['seche', 'maintien'], [555, 58, 62, 8],
    [g('Dinde (escalope)', 180, V), g('Quinoa', 80, E), g('Poivron', 150, F), g('Courgette', 150, F)]),
  R('Kefta de bœuf, semoule et tomates', LD, 25, 2, ['masse', 'maintien'], [580, 45, 79, 9],
    [g('Bœuf haché 5 %', 150, V), g('Semoule', 90, E), g('Tomates', 150, F), u('Oignon', 1, F)]),
  R('Poulet, pommes de terre et haricots verts', LD, 35, 1, ALL, [585, 55, 58, 14],
    [g('Blanc de poulet', 200, V), g('Pommes de terre', 300, F), g('Haricots verts', 150, F), ml('Huile d’olive', 10, E)]),
  R('Cabillaud, riz et épinards', LD, 20, 2, ['seche', 'maintien'], [555, 48, 71, 8],
    [g('Cabillaud', 200, V), g('Riz basmati', 90, E), g('Épinards', 150, F), ml('Huile d’olive', 5, E)]),
  R('Tofu sauté, riz et légumes', LD, 20, 2, ['seche', 'maintien'], [580, 35, 74, 15],
    [g('Tofu ferme', 200, P), g('Riz basmati', 80, E), g('Poivron', 150, F), ml('Sauce soja', 15, E)]),
  R('Chili sin carne', LD, 30, 1, ALL, [607, 26, 108, 4],
    [g('Haricots rouges (cuits)', 200, E), g('Maïs en boîte', 80, E), g('Sauce tomate', 150, E), g('Riz basmati', 60, E), u('Oignon', 1, F)]),
  R('Pois chiches, épinards et œufs', LD, 20, 1, ['maintien', 'seche'], [545, 36, 65, 15],
    [g('Pois chiches (cuits)', 200, E), g('Épinards', 150, F), u('Œufs', 2, P), u('Oignon', 1, F)]),
  R('Pâtes thon et tomate', LD, 15, 1, ['seche', 'maintien'], [550, 52, 72, 5],
    [g('Pâtes complètes', 100, E), g('Thon au naturel', 150, E), g('Sauce tomate', 100, E)]),
  R('Pâtes saumon et épinards', LD, 20, 3, ['masse'], [690, 43, 69, 26],
    [g('Pâtes complètes', 100, E), g('Saumon', 130, V), g('Épinards', 100, F), g('Crème légère', 40, P)]),
  R('Bowl poulet, avocat et quinoa', LD, 20, 3, ['masse', 'maintien'], [580, 49, 50, 19],
    [g('Blanc de poulet', 160, V), g('Quinoa', 70, E), g('Avocat', 80, F), g('Tomates', 100, F)]),
  R('Sandwich thon et crudités', LD, 10, 1, ['seche', 'maintien'], [385, 35, 49, 5],
    [g('Pain complet', 100, B), g('Thon au naturel', 100, E), g('Tomates', 100, F), g('Salade verte', 30, F)]),
  R('Wrap dinde et crudités', LD, 15, 2, ['maintien', 'masse'], [575, 41, 66, 15],
    [u('Wraps de blé', 2, B), g('Dinde hachée', 150, V), g('Poivron', 100, F), g('Salade verte', 40, F)]),
  R('Steak haché, patate douce et haricots verts', LD, 25, 2, ALL, [450, 38, 58, 8],
    [g('Bœuf haché 5 %', 150, V), g('Patate douce', 250, F), g('Haricots verts', 150, F)]),
  R('Omelette légumes et feta', LD, 15, 2, ['maintien', 'masse'], [500, 31, 35, 25],
    [u('Œufs', 3, P), g('Feta', 40, P), g('Poivron', 100, F), g('Pain complet', 60, B)]),
  R('Shakshuka', LD, 25, 1, ['maintien'], [505, 29, 53, 17],
    [u('Œufs', 3, P), g('Sauce tomate', 200, E), g('Poivron', 100, F), u('Oignon', 1, F), g('Pain complet', 60, B)]),
  R('Couscous de poulet et légumes', LD, 35, 2, ['masse'], [715, 62, 98, 7],
    [g('Semoule', 90, E), g('Blanc de poulet', 180, V), g('Carottes', 100, F), g('Courgette', 150, F), g('Pois chiches (cuits)', 80, E)]),
  R('Dahl de lentilles corail et yaourt', LD, 25, 1, ['maintien', 'seche'], [650, 38, 112, 3],
    [g('Lentilles corail', 90, E), g('Tomates', 150, F), u('Oignon', 1, F), g('Riz basmati', 60, E), g('Yaourt grec 0 %', 100, P)]),
  R('Brochettes de dinde, riz et salade', LD, 25, 2, ALL, [545, 51, 67, 8],
    [g('Dinde (escalope)', 180, V), g('Riz basmati', 80, E), g('Tomates', 100, F), g('Concombre', 100, F), ml('Huile d’olive', 5, E)]),
  R('Truite, pommes de terre et haricots verts', LD, 25, 2, ['maintien', 'seche'], [490, 44, 50, 12],
    [g('Truite', 180, V), g('Pommes de terre', 250, F), g('Haricots verts', 150, F)]),
  R('Crevettes, riz et brocoli', LD, 15, 3, ['seche', 'maintien'], [590, 54, 76, 10],
    [g('Crevettes cuites', 200, V), g('Riz basmati', 80, E), g('Brocoli', 200, F), ml('Huile d’olive', 5, E)]),
  R('Salade de pois chiches et feta', LD, 10, 2, ['maintien'], [585, 27, 62, 26],
    [g('Pois chiches (cuits)', 200, E), g('Feta', 50, P), g('Concombre', 100, F), g('Tomates', 150, F), ml('Huile d’olive', 10, E)]),
  R('Pâtes bolognaise de dinde', LD, 25, 2, ['masse', 'maintien'], [660, 48, 90, 10],
    [g('Pâtes complètes', 110, E), g('Dinde hachée', 150, V), g('Sauce tomate', 150, E), u('Oignon', 1, F)]),
  R('Riz cantonais au poulet', LD, 20, 2, ['masse'], [695, 60, 80, 13],
    [g('Riz basmati', 90, E), g('Blanc de poulet', 150, V), u('Œufs', 2, P), g('Petits pois', 80, F), ml('Sauce soja', 15, E)]),

  // ----- Collations -----
  R('Banane et beurre de cacahuète', ['s'], 2, 1, ['masse'], [227, 6, 31, 10],
    [u('Banane', 1, F), g('Beurre de cacahuète', 20, E)]),
  R('Shaker whey et pomme', ['s'], 2, 2, ['seche', 'maintien'], [177, 24, 18, 2],
    [g('Whey (poudre)', 30, E), u('Pomme', 1, F)]),
  R('Yaourt grec et framboises', ['s'], 2, 2, ['seche'], [128, 16, 11, 1],
    [g('Yaourt grec 0 %', 150, P), g('Framboises', 100, F)]),
  R('Galettes de riz et thon', ['s'], 5, 1, ['seche'], [202, 22, 24, 2],
    [g('Galettes de riz', 30, E), g('Thon au naturel', 80, E)]),
  R('Amandes et dattes', ['s'], 1, 1, ['masse', 'maintien'], [257, 6, 32, 13],
    [g('Amandes', 25, E), g('Dattes', 40, F)]),
  R('Houmous, carottes et pita', ['s'], 5, 1, ['maintien'], [302, 9, 40, 11],
    [g('Houmous', 60, P), g('Carottes', 150, F), g('Pain pita', 40, B)]),
  R('Cottage cheese et concombre', ['s'], 3, 1, ['seche'], [159, 17, 7, 7],
    [g('Cottage cheese', 150, P), g('Concombre', 100, F)])
];
