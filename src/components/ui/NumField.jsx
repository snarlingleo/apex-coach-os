import { useEffect, useState } from 'react';

export default function NumField({ value, onCommit, min = 0, max = 100000, className }) {
  const lo = Number(min);
  const hi = Number(max);
  const clean = (v) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Number(v) : lo);

  const [txt, setTxt] = useState(String(clean(value)));

  useEffect(() => {
    setTxt(String(clean(value)));
  }, [value]);

  function commit() {
    let n = Number(String(txt).replace(',', '.'));
    if (String(txt).trim() === '' || !Number.isFinite(n)) n = clean(value);
    n = Math.min(hi, Math.max(lo, n));
    setTxt(String(n));
    if (n !== value) onCommit(n);
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      className={className}
      value={txt}
      onChange={(e) => setTxt(e.target.value)}
      onBlur={commit}
    />
  );
}
