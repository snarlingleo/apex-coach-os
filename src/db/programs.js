// Les noms doivent correspondre exactement à ceux de seedData.js
export const programs = [
  {
    name: 'Push / Pull / Legs',
    days: [
      {
        name: 'Push',
        exercises: [
          { name: 'Développé couché', sets: 4 },
          { name: 'Développé incliné haltères', sets: 3 },
          { name: 'Développé militaire', sets: 3 },
          { name: 'Élévations latérales', sets: 3 },
          { name: 'Extensions triceps poulie', sets: 3 },
          { name: 'Dips', sets: 3 }
        ]
      },
      {
        name: 'Pull',
        exercises: [
          { name: 'Tractions', sets: 4 },
          { name: 'Rowing barre', sets: 3 },
          { name: 'Tirage vertical', sets: 3 },
          { name: 'Rowing haltère', sets: 3 },
          { name: 'Oiseau haltères', sets: 3 },
          { name: 'Curl biceps', sets: 3 },
          { name: 'Curl marteau', sets: 3 }
        ]
      },
      {
        name: 'Legs',
        exercises: [
          { name: 'Squat', sets: 4 },
          { name: 'Soulevé de terre roumain', sets: 3 },
          { name: 'Presse à cuisses', sets: 3 },
          { name: 'Leg curl', sets: 3 },
          { name: 'Leg extension', sets: 3 },
          { name: 'Mollets debout', sets: 4 },
          { name: 'Gainage', sets: 3 }
        ]
      }
    ]
  },
  {
    name: 'Haut / Bas',
    days: [
      {
        name: 'Haut du corps',
        exercises: [
          { name: 'Développé couché', sets: 4 },
          { name: 'Rowing barre', sets: 4 },
          { name: 'Développé militaire', sets: 3 },
          { name: 'Tirage vertical', sets: 3 },
          { name: 'Curl biceps', sets: 3 },
          { name: 'Extensions triceps poulie', sets: 3 }
        ]
      },
      {
        name: 'Bas du corps',
        exercises: [
          { name: 'Squat', sets: 4 },
          { name: 'Soulevé de terre roumain', sets: 3 },
          { name: 'Fentes bulgares', sets: 3 },
          { name: 'Hip thrust', sets: 3 },
          { name: 'Leg curl', sets: 3 },
          { name: 'Mollets debout', sets: 4 },
          { name: 'Gainage', sets: 3 }
        ]
      }
    ]
  },
  {
    name: 'Full body',
    days: [
      {
        name: 'Full body A',
        exercises: [
          { name: 'Squat', sets: 3 },
          { name: 'Développé couché', sets: 3 },
          { name: 'Rowing barre', sets: 3 },
          { name: 'Élévations latérales', sets: 2 },
          { name: 'Curl biceps', sets: 2 },
          { name: 'Gainage', sets: 3 }
        ]
      },
      {
        name: 'Full body B',
        exercises: [
          { name: 'Soulevé de terre roumain', sets: 3 },
          { name: 'Développé militaire', sets: 3 },
          { name: 'Tractions', sets: 3 },
          { name: 'Presse à cuisses', sets: 3 },
          { name: 'Dips', sets: 2 },
          { name: 'Extensions triceps poulie', sets: 2 }
        ]
      }
    ]
  }
];
