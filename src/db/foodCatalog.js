// [nom, kcal, protéines, glucides, lipides, halal (facultatif)] pour 100 g
const G = {
  'Viandes': ['a-verifier', [
    ['Cuisse de poulet sans peau (crue)', 120, 19, 0, 5],
    ['Poulet rôti (sans peau)', 165, 25, 0, 7],
    ['Dinde hachée (crue)', 120, 20, 0, 4],
    ['Escalope de veau (crue)', 110, 21, 0, 2.5],
    ['Bœuf rumsteck (cru)', 130, 21, 0, 5],
    ['Steak haché 15 % (cru)', 200, 18, 0, 15],
    ['Gigot d’agneau (cru)', 190, 19, 0, 12],
    ['Foie de volaille (cru)', 120, 17, 1, 5]
  ]],
  'Poissons': ['oui', [
    ['Cabillaud (cru)', 80, 18, 0, 0.7],
    ['Colin (cru)', 80, 17, 0, 0.8],
    ['Merlu (cru)', 75, 17, 0, 0.8],
    ['Sole (crue)', 80, 17, 0, 1],
    ['Truite (crue)', 140, 20, 0, 6.5],
    ['Thon frais (cru)', 130, 25, 0, 3],
    ['Thon à l’huile (égoutté)', 190, 26, 0, 9],
    ['Sardines en boîte', 190, 22, 0, 11],
    ['Maquereau (cru)', 205, 19, 0, 14],
    ['Crevettes (cuites)', 100, 21, 0, 1.5]
  ]],
  'Œufs et produits laitiers': ['oui', [
    ['Blanc d’œuf', 48, 10.5, 0.7, 0.2],
    ['Lait entier', 64, 3.3, 4.8, 3.6],
    ['Yaourt nature', 55, 4, 6, 1.5],
    ['Yaourt grec 0 %', 55, 10, 4, 0.2, 'a-verifier'],
    ['Fromage blanc 3 %', 75, 7.5, 4, 3, 'a-verifier'],
    ['Cottage cheese', 98, 11, 3.4, 4.3, 'a-verifier'],
    ['Mozzarella', 250, 18, 1, 19, 'a-verifier'],
    ['Emmental', 380, 28, 1, 29, 'a-verifier'],
    ['Parmesan', 400, 36, 0, 28, 'a-verifier'],
    ['Feta', 265, 14, 4, 21, 'a-verifier'],
    ['Ricotta', 170, 11, 3, 13, 'a-verifier'],
    ['Crème légère', 145, 3, 4, 14],
    ['Beurre', 745, 0.7, 0.5, 82],
    ['Lait d’amande (sans sucre)', 15, 0.5, 0, 1.1],
    ['Lait de soja (sans sucre)', 40, 3.3, 2.5, 1.8],
    ['Boisson avoine', 45, 1, 7, 1.5]
  ]],
  'Féculents': ['oui', [
    ['Riz complet (cru)', 350, 7.5, 74, 2.5],
    ['Pâtes blanches (crues)', 355, 12, 72, 1.5],
    ['Semoule (crue)', 360, 12.5, 73, 1.5],
    ['Quinoa (cru)', 370, 14, 64, 6],
    ['Boulgour (cru)', 345, 12, 69, 1.5],
    ['Gnocchis', 150, 3.5, 32, 0.5],
    ['Maïs en boîte', 80, 3, 14, 1.3],
    ['Baguette', 270, 9, 56, 1],
    ['Pain de mie complet', 250, 10, 43, 4],
    ['Pain pita', 275, 9, 55, 1.2],
    ['Wraps de blé', 300, 8, 50, 7],
    ['Galettes de riz', 380, 8, 80, 3],
    ['Muesli', 360, 9, 64, 6],
    ['Corn flakes', 375, 7, 84, 1],
    ['Farine de blé', 350, 10, 73, 1]
  ]],
  'Légumineuses et végétal': ['oui', [
    ['Haricots rouges (cuits)', 120, 8, 17, 0.5],
    ['Haricots blancs (cuits)', 110, 7, 16, 0.5],
    ['Lentilles corail (crues)', 350, 24, 55, 1.5],
    ['Pois chiches (secs)', 360, 20, 55, 5],
    ['Tofu ferme', 125, 13, 2, 7],
    ['Tempeh', 190, 19, 9, 11],
    ['Edamame', 120, 12, 9, 5],
    ['Houmous', 230, 7, 12, 17]
  ]],
  'Fruits': ['oui', [
    ['Orange', 47, 0.9, 10, 0.2],
    ['Clémentine', 47, 0.9, 10, 0.2],
    ['Kiwi', 60, 1.1, 12, 0.5],
    ['Fraises', 33, 0.7, 6, 0.3],
    ['Framboises', 45, 1.2, 5, 0.5],
    ['Myrtilles', 57, 0.7, 12, 0.3],
    ['Raisin', 70, 0.7, 17, 0.2],
    ['Mangue', 60, 0.8, 14, 0.4],
    ['Ananas', 50, 0.5, 12, 0.1],
    ['Poire', 57, 0.4, 13, 0.1],
    ['Pêche', 40, 0.9, 9, 0.1],
    ['Cerises', 63, 1, 14, 0.3],
    ['Pastèque', 30, 0.6, 7, 0.2],
    ['Avocat', 160, 2, 2, 15],
    ['Dattes', 280, 2, 65, 0.4],
    ['Raisins secs', 300, 3, 70, 0.5]
  ]],
  'Légumes': ['oui', [
    ['Épinards', 23, 2.9, 1.4, 0.4],
    ['Courgette', 17, 1.2, 2, 0.3],
    ['Tomate', 18, 0.9, 3, 0.2],
    ['Concombre', 12, 0.6, 2, 0.1],
    ['Carotte', 36, 0.8, 7, 0.3],
    ['Poivron', 28, 1, 5, 0.3],
    ['Haricots verts', 31, 1.8, 5, 0.2],
    ['Chou-fleur', 25, 2, 3, 0.3],
    ['Champignons', 22, 3, 0.5, 0.3],
    ['Oignon', 40, 1.1, 8, 0.1],
    ['Aubergine', 24, 1, 3, 0.2],
    ['Salade verte', 15, 1.3, 1.5, 0.2],
    ['Petits pois', 80, 5, 12, 0.4],
    ['Potiron', 28, 1, 5, 0.1],
    ['Betterave cuite', 45, 1.7, 8, 0.2],
    ['Asperges', 20, 2.2, 2, 0.2]
  ]],
  'Oléagineux et graines': ['oui', [
    ['Noix', 700, 15, 7, 65],
    ['Noix de cajou', 580, 18, 30, 44],
    ['Noisettes', 650, 15, 7, 61],
    ['Pistaches', 570, 20, 18, 45],
    ['Cacahuètes', 600, 26, 10, 50],
    ['Graines de chia', 480, 17, 8, 31],
    ['Graines de lin', 530, 18, 2, 42],
    ['Graines de courge', 560, 30, 5, 46],
    ['Purée d’amande', 620, 21, 7, 56],
    ['Noix de coco râpée', 650, 6, 6, 64]
  ]],
  'Huiles et sauces': ['oui', [
    ['Huile de colza', 884, 0, 0, 100],
    ['Huile de tournesol', 900, 0, 0, 100],
    ['Huile de coco', 890, 0, 0, 99],
    ['Mayonnaise', 700, 1, 1, 77],
    ['Sauce tomate', 35, 1.5, 6, 0.5],
    ['Sauce soja', 60, 8, 5, 0.1],
    ['Moutarde', 70, 4, 5, 4],
    ['Ketchup', 100, 1.2, 25, 0.1]
  ]],
  'Produits sucrés': ['a-verifier', [
    ['Chocolat noir 70 %', 560, 9, 30, 42],
    ['Chocolat au lait', 540, 7, 57, 31],
    ['Pâte à tartiner', 540, 6, 58, 31],
    ['Biscuits secs', 450, 7, 72, 15],
    ['Barre de céréales', 400, 6, 68, 11],
    ['Glace vanille', 200, 3.5, 24, 10],
    ['Miel', 304, 0.3, 82, 0, 'oui'],
    ['Confiture', 250, 0.4, 60, 0, 'oui'],
    ['Sirop d’érable', 260, 0, 67, 0, 'oui'],
    ['Sucre', 400, 0, 100, 0, 'oui'],
    ['Compote sans sucre ajouté', 45, 0.4, 10, 0.1, 'oui']
  ]],
  'Boissons': ['oui', [
    ['Jus d’orange', 45, 0.7, 10, 0.2],
    ['Boisson isotonique', 25, 0, 6, 0],
    ['Cola', 42, 0, 10.6, 0],
    ['Café noir', 1, 0.1, 0, 0]
  ]],
  'Compléments': ['a-verifier', [
    ['Whey (poudre)', 390, 78, 6, 6],
    ['Caséine (poudre)', 370, 80, 4, 2],
    ['Protéine végétale (poudre)', 380, 75, 6, 6, 'oui'],
    ['Gainer (poudre)', 380, 20, 65, 5],
    ['Barre protéinée', 360, 33, 35, 10]
  ]]
};

export const CATALOG = Object.entries(G).flatMap(([cat, [defHalal, rows]]) =>
  rows.map(([name, kcal, p, c, f, halal]) => ({ name, kcal, p, c, f, halal: halal || defHalal, cat }))
);
