// tags : 'masse', 'seche', 'maintien'. budget : 1 = économique, 2 = moyen, 3 = élevé
// ingredients : quantités pour 1 portion
export const recipes = [
  {
    name: 'Bol avoine protéiné',
    time: 5, budget: 1, tags: ['masse', 'maintien'],
    kcal: 520, p: 38, c: 62, f: 12,
    items: ['80 g de flocons d’avoine', '200 g de skyr', '1 banane'],
    ingredients: [
      { name: 'Flocons d’avoine', qty: 80, unit: 'g', aisle: 'Épicerie' },
      { name: 'Skyr nature', qty: 200, unit: 'g', aisle: 'Produits frais' },
      { name: 'Banane', qty: 1, unit: 'pièce', aisle: 'Fruits et légumes' }
    ]
  },
  {
    name: 'Riz, poulet et légumes',
    time: 20, budget: 2, tags: ['masse', 'seche', 'maintien'],
    kcal: 650, p: 52, c: 78, f: 12,
    items: ['100 g de riz basmati (cru)', '200 g de blanc de poulet', 'Légumes au choix'],
    ingredients: [
      { name: 'Riz basmati', qty: 100, unit: 'g', aisle: 'Épicerie' },
      { name: 'Blanc de poulet', qty: 200, unit: 'g', aisle: 'Viandes et poissons' },
      { name: 'Légumes au choix', qty: 200, unit: 'g', aisle: 'Fruits et légumes' }
    ]
  },
  {
    name: 'Omelette 4 œufs',
    time: 10, budget: 1, tags: ['masse', 'seche', 'maintien'],
    kcal: 420, p: 30, c: 3, f: 32,
    items: ['4 œufs', 'Épices', '1 c. à café d’huile d’olive'],
    ingredients: [
      { name: 'Œufs', qty: 4, unit: 'pièce', aisle: 'Produits frais' },
      { name: 'Huile d’olive', qty: 5, unit: 'ml', aisle: 'Épicerie' }
    ]
  },
  {
    name: 'Salade de thon et riz',
    time: 10, budget: 1, tags: ['seche', 'maintien'],
    kcal: 480, p: 42, c: 55, f: 8,
    items: ['150 g de thon au naturel', '80 g de riz basmati (cru)', 'Tomates, concombre'],
    ingredients: [
      { name: 'Thon au naturel', qty: 150, unit: 'g', aisle: 'Épicerie' },
      { name: 'Riz basmati', qty: 80, unit: 'g', aisle: 'Épicerie' },
      { name: 'Tomates', qty: 150, unit: 'g', aisle: 'Fruits et légumes' },
      { name: 'Concombre', qty: 100, unit: 'g', aisle: 'Fruits et légumes' }
    ]
  },
  {
    name: 'Pâtes au bœuf haché',
    time: 20, budget: 2, tags: ['masse'],
    kcal: 780, p: 52, c: 90, f: 20,
    items: ['120 g de pâtes complètes (crues)', '150 g de bœuf haché 5 %', 'Sauce tomate'],
    ingredients: [
      { name: 'Pâtes complètes', qty: 120, unit: 'g', aisle: 'Épicerie' },
      { name: 'Bœuf haché 5 %', qty: 150, unit: 'g', aisle: 'Viandes et poissons' },
      { name: 'Sauce tomate', qty: 100, unit: 'g', aisle: 'Épicerie' }
    ]
  },
  {
    name: 'Saumon, patate douce et brocoli',
    time: 25, budget: 3, tags: ['masse', 'maintien'],
    kcal: 640, p: 40, c: 55, f: 28,
    items: ['150 g de saumon', '250 g de patate douce', '150 g de brocoli'],
    ingredients: [
      { name: 'Saumon', qty: 150, unit: 'g', aisle: 'Viandes et poissons' },
      { name: 'Patate douce', qty: 250, unit: 'g', aisle: 'Fruits et légumes' },
      { name: 'Brocoli', qty: 150, unit: 'g', aisle: 'Fruits et légumes' }
    ]
  },
  {
    name: 'Fromage blanc et amandes',
    time: 2, budget: 1, tags: ['seche', 'maintien'],
    kcal: 280, p: 30, c: 14, f: 12,
    items: ['250 g de fromage blanc 0 %', '20 g d’amandes', '1 pomme'],
    ingredients: [
      { name: 'Fromage blanc 0 %', qty: 250, unit: 'g', aisle: 'Produits frais' },
      { name: 'Amandes', qty: 20, unit: 'g', aisle: 'Épicerie' },
      { name: 'Pomme', qty: 1, unit: 'pièce', aisle: 'Fruits et légumes' }
    ]
  },
  {
    name: 'Curry de lentilles',
    time: 30, budget: 1, tags: ['seche', 'maintien', 'masse'],
    kcal: 560, p: 30, c: 85, f: 9,
    items: ['120 g de lentilles (crues)', 'Oignon, tomate, épices', '80 g de riz basmati (cru)'],
    ingredients: [
      { name: 'Lentilles', qty: 120, unit: 'g', aisle: 'Épicerie' },
      { name: 'Oignon', qty: 1, unit: 'pièce', aisle: 'Fruits et légumes' },
      { name: 'Tomates', qty: 150, unit: 'g', aisle: 'Fruits et légumes' },
      { name: 'Riz basmati', qty: 80, unit: 'g', aisle: 'Épicerie' }
    ]
  }
];
