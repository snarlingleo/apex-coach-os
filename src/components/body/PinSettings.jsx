import { useState } from 'react';
import { hasPin, setPin, removePin, verifyPin, validPinFormat } from '../../utils/pin';

const input = 'w-full bg-black border border-line rounded-lg p-2 text-white';
const digits = (v) => v.replace(/\D/g, '').slice(0, 8);

export default function PinSettings() {
  const [active, setActive] = useState(hasPin());
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [conf, setConf] = useState('');
  const [msg, setMsg] = useState('');

  const reset = () => { setCur(''); setNext(''); setConf(''); };

  async function save() {
    if (active && !(await verifyPin(cur))) return setMsg('PIN actuel incorrect (ou blocage temporaire).');
    if (!validPinFormat(next)) return setMsg('Le PIN doit contenir 4 à 8 chiffres.');
    if (next !== conf) return setMsg('La confirmation ne correspond pas.');
    await setPin(next);
    setActive(true);
    reset();
    setMsg('PIN enregistré.');
  }

  async function remove() {
    if (!(await verifyPin(cur))) return setMsg('PIN actuel incorrect (ou blocage temporaire).');
    removePin();
    setActive(false);
    reset();
    setMsg('PIN supprimé.');
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 space-y-3">
      <p className="text-sm text-zinc-400">Code PIN {active ? '(activé)' : '(désactivé)'}</p>
      {active && (
        <input className={input} type="password" inputMode="numeric" placeholder="PIN actuel" value={cur} onChange={(e) => setCur(digits(e.target.value))} />
      )}
      <input className={input} type="password" inputMode="numeric" placeholder="Nouveau PIN (4 à 8 chiffres)" value={next} onChange={(e) => setNext(digits(e.target.value))} />
      <input className={input} type="password" inputMode="numeric" placeholder="Confirmer le PIN" value={conf} onChange={(e) => setConf(digits(e.target.value))} />
      <div className="flex gap-2">
        <button onClick={save} className="flex-1 p-3 rounded-lg border border-apex text-apex font-bold">
          {active ? 'Modifier le PIN' : 'Activer le PIN'}
        </button>
        {active && (
          <button onClick={remove} className="px-4 rounded-lg border border-line text-red-400">Supprimer</button>
        )}
      </div>
      {msg && <p className="text-xs text-apex">{msg}</p>}
      <p className="text-xs text-zinc-500">
        Le PIN verrouille l'écran à l'ouverture et après 5 minutes en arrière-plan. Il ne chiffre pas les données. En cas d'oubli, la seule issue est d'effacer les données du site : exportez donc une sauvegarde avant de l'activer.
      </p>
    </section>
  );
}
