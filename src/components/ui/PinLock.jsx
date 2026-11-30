import { useEffect, useState } from 'react';
import { verifyPin, lockedSeconds } from '../../utils/pin';

export default function PinLock({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');
  const [wait, setWait] = useState(lockedSeconds());

  useEffect(() => {
    if (wait <= 0) return;
    const t = setInterval(() => setWait(lockedSeconds()), 1000);
    return () => clearInterval(t);
  }, [wait > 0]);

  async function submit(e) {
    e.preventDefault();
    if (wait > 0) return;
    if (await verifyPin(pin)) {
      onUnlock();
    } else {
      setPin('');
      const w = lockedSeconds();
      setWait(w);
      setMsg(w > 0 ? 'Trop d’erreurs.' : 'Code incorrect.');
    }
  }

  return (
    <form onSubmit={submit} className="min-h-full p-6 pt-safe flex flex-col justify-center gap-4">
      <h1 className="text-3xl font-black text-apex">APEX COACH OS</h1>
      <p className="text-zinc-400">Saisissez votre code PIN.</p>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={8}
        autoFocus
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        className="w-full bg-card border border-line rounded-lg p-3 text-white text-center text-2xl tracking-widest"
      />
      {wait > 0 && <p className="text-sm text-red-400">Réessayez dans {wait} s.</p>}
      {wait <= 0 && msg && <p className="text-sm text-red-400">{msg}</p>}
      <button type="submit" disabled={pin.length < 4 || wait > 0} className="w-full p-3 rounded-lg bg-apex text-black font-bold disabled:opacity-40">
        Déverrouiller
      </button>
    </form>
  );
}
