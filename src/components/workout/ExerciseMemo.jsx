import { useEffect, useState } from 'react';
import { db } from '../../db/database';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

function resize(file, max = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function ExerciseMemo({ ex }) {
  const [memo, setMemo] = useState(ex.memo || '');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMemo(ex.memo || '');
  }, [ex.id]);

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await db.exercises.update(ex.id, { photo: await resize(file) });
    } catch (err) {
      /* ignoré */
    }
    e.target.value = '';
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-xs text-zinc-400 underline"
      >
        {open ? 'Masquer' : 'Réglages et photo'}{ex.memo || ex.photo ? ' •' : ''}
      </button>
      {open && (
        <div className="space-y-2">
          <textarea
            rows="2"
            className={input}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            onBlur={() => db.exercises.update(ex.id, { memo: memo.trim() })}
            placeholder="Réglage de la machine, hauteur du siège, prise…"
          />
          {ex.photo && <img src={ex.photo} alt={`Réglage ${ex.name}`} className="rounded-lg max-h-48" />}
          <div className="flex gap-2">
            <label className="px-3 py-2 rounded-lg border border-line text-sm cursor-pointer">
              {ex.photo ? 'Changer la photo' : 'Ajouter une photo'}
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onPhoto} />
            </label>
            {ex.photo && (
              <button
                type="button"
                onClick={() => db.exercises.update(ex.id, { photo: null })}
                className="px-3 py-2 rounded-lg border border-line text-sm"
              >
                Retirer la photo
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
