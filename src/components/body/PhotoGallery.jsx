import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { dayKey } from '../../utils/dateUtils';
import ConfirmButton from '../ui/ConfirmButton';

const ANGLES = ['Face', 'Profil', 'Dos'];
const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';

function resize(file, max = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * r);
      c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image illisible.'));
    };
    img.src = url;
  });
}

export default function PhotoGallery({ profileId }) {
  const photos = useLiveQuery(
    () => db.photos.where('profileId').equals(profileId).toArray(),
    [profileId]
  );
  const [angle, setAngle] = useState(ANGLES[0]);
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState('');

  const list = (photos || []).slice().sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const sameAngle = list.filter((p) => p.angle === angle);
  const first = sameAngle[0];
  const last = sameAngle[sameAngle.length - 1];

  async function onFile(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = await resize(file);
      await db.photos.add({ profileId, date: dayKey(), angle, data });
      setMsg('Photo enregistrée sur cet appareil.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Photos de progression</p>
      <div className="flex gap-2">
        <select className={input} value={angle} onChange={(e) => setAngle(e.target.value)}>
          {ANGLES.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <input type="file" accept="image/*" onChange={onFile} className="text-sm" />
      {msg && <p className="text-xs text-apex">{msg}</p>}

      {first && last && first.id !== last.id && (
        <div>
          <p className="text-xs text-zinc-500 mb-1">Comparaison ({angle}) : première et dernière photo</p>
          <div className="grid grid-cols-2 gap-2">
            {[first, last].map((p) => (
              <figure key={p.id}>
                <img src={p.data} alt={`${p.angle} ${p.date}`} className="w-full rounded-lg" />
                <figcaption className="text-xs text-zinc-400 text-center">{p.date}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {list.length === 0 && <p className="text-sm text-zinc-500">Aucune photo enregistrée.</p>}
      <div className="grid grid-cols-3 gap-2">
        {list.slice().reverse().map((p) => (
          <div key={p.id} className="space-y-1">
            <button onClick={() => setOpen(open === p.id ? null : p.id)} className="block w-full">
              <img src={p.data} alt={`${p.angle} ${p.date}`} className="w-full aspect-square object-cover rounded-lg" />
            </button>
            <p className="text-[10px] text-zinc-500 text-center">{p.date.slice(5)} · {p.angle}</p>
            <div className="text-center">
              <ConfirmButton onConfirm={() => db.photos.delete(p.id)} message="Supprimer cette photo ?" />
            </div>
          </div>
        ))}
      </div>

      {open && list.find((p) => p.id === open) && (
        <div className="space-y-2">
          <img src={list.find((p) => p.id === open).data} alt="Agrandissement" className="w-full rounded-lg" />
          <button onClick={() => setOpen(null)} className="w-full p-2 rounded-lg border border-line text-sm">Fermer</button>
        </div>
      )}
      <p className="text-xs text-zinc-500">Les photos restent sur votre appareil et dans vos sauvegardes JSON.</p>
    </section>
  );
}
