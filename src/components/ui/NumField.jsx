import { useEffect, useState } from 'react';

export default function NumField({ value, onCommit, min, max, className }) {
  const safe = Number.isFinite(Number(value)) ? value : min;
  const [txt, setTxt] = useState(String(safe));

  useEffect(() => {
    setTxt(String(Number.isFinite(Number(value)) ? value : min));
  }, [value, min]);

  function commit() {
    let n = Number(txt.replace(',', '.'));
    if (txt.trim() === '' || !isFinite(n)) n = safe;
    n = Math.min(max, Math.max(min, n));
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
