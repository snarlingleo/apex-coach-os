// Zones [x, y, largeur, hauteur] dans une silhouette de 60 x 120
const ZONES = {
  Pectoraux: { f: [[19, 24, 22, 12]] },
  Épaules: { f: [[8, 20, 11, 10], [41, 20, 11, 10]], b: [[8, 20, 11, 10], [41, 20, 11, 10]] },
  Biceps: { f: [[9, 31, 8, 13], [43, 31, 8, 13]] },
  Triceps: { b: [[9, 31, 8, 13], [43, 31, 8, 13]] },
  'Avant-bras': { f: [[9, 45, 8, 12], [43, 45, 8, 12]], b: [[9, 45, 8, 12], [43, 45, 8, 12]] },
  Abdominaux: { f: [[22, 38, 16, 18]] },
  Dos: { b: [[19, 24, 22, 28]] },
  Fessiers: { b: [[19, 55, 22, 10]] },
  Quadriceps: { f: [[19, 62, 10, 26], [31, 62, 10, 26]] },
  Ischios: { b: [[19, 64, 10, 26], [31, 64, 10, 26]] },
  Mollets: { b: [[19, 92, 10, 17], [31, 92, 10, 17]], f: [[19, 92, 10, 17], [31, 92, 10, 17]] },
  Jambes: { f: [[19, 62, 10, 44], [31, 62, 10, 44]], b: [[19, 62, 10, 44], [31, 62, 10, 44]] }
};

function Body({ shapes = [] }) {
  return (
    <g>
      <g className="mm-base">
        <circle cx="30" cy="10" r="8" />
        <rect x="18" y="21" width="24" height="38" rx="6" />
        <rect x="9" y="21" width="8" height="38" rx="4" />
        <rect x="43" y="21" width="8" height="38" rx="4" />
        <rect x="19" y="60" width="10" height="48" rx="4" />
        <rect x="31" y="60" width="10" height="48" rx="4" />
      </g>
      <g className="mm-hot">
        {shapes.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="4" />
        ))}
      </g>
    </g>
  );
}

export default function MuscleMap({ muscle, size = 56 }) {
  const z = ZONES[muscle] || {};
  return (
    <svg
      viewBox="0 0 130 120"
      width={size * 1.08}
      height={size}
      role="img"
      aria-label={`Muscle travaillé : ${muscle || 'non précisé'} (face et dos)`}
    >
      <Body shapes={z.f} />
      <g transform="translate(70 0)">
        <Body shapes={z.b} />
      </g>
    </svg>
  );
}
