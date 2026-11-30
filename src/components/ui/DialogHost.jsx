import { useEffect, useRef, useState } from 'react';

export default function DialogHost() {
  const [toastText, setToastText] = useState('');
  const [dlg, setDlg] = useState(null);
  const [value, setValue] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    const onToast = (e) => {
      setToastText(e.detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToastText(''), 2800);
    };
    const onDialog = (e) => {
      setDlg(e.detail);
      setValue(e.detail.defaultValue || '');
    };
    window.addEventListener('apex-toast', onToast);
    window.addEventListener('apex-dialog', onDialog);
    return () => {
      window.removeEventListener('apex-toast', onToast);
      window.removeEventListener('apex-dialog', onDialog);
      clearTimeout(timer.current);
    };
  }, []);

  function close(result) {
    dlg?.resolve(result);
    setDlg(null);
  }

  useEffect(() => {
    if (!dlg) return;
    const onKey = (e) => e.key === 'Escape' && close(dlg.type === 'text' ? null : false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dlg]);

  return (
    <>
      <div className="fixed bottom-24 inset-x-4 flex justify-center pointer-events-none" style={{ zIndex: 110 }} role="status" aria-live="polite">
        {toastText && (
          <div className="toast bg-card border border-apex text-white text-sm rounded-xl px-4 py-3 shadow-lg max-w-sm">
            {toastText}
          </div>
        )}
      </div>

      {dlg && (
        <div className="dlg-backdrop" onClick={() => close(dlg.type === 'text' ? null : false)}>
          <form
            className="dlg-box"
            role="dialog"
            aria-modal="true"
            aria-label={dlg.message}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              close(dlg.type === 'text' ? value : true);
            }}
          >
            <p className="text-white mb-4">{dlg.message}</p>
            {dlg.type === 'text' && (
              <input
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full bg-black border border-line rounded-lg p-3 text-white mb-4"
              />
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => close(dlg.type === 'text' ? null : false)}
                className="flex-1 p-3 rounded-lg border border-line text-white"
              >
                Annuler
              </button>
              <button type="submit" autoFocus={dlg.type !== 'text'} className="flex-1 p-3 rounded-lg bg-apex text-black font-bold">
                Valider
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
