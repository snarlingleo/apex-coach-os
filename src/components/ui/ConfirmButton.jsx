import { useEffect, useState } from 'react';

export default function ConfirmButton({
  onConfirm,
  label = 'Supprimer',
  message = 'Confirmer la suppression ?',
  className = 'text-red-400 text-xs'
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <div className="dlg-backdrop" onClick={() => setOpen(false)}>
          <div
            className="dlg-box"
            role="alertdialog"
            aria-modal="true"
            aria-label={message}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white mb-5">{message}</p>
            <div className="flex gap-3">
              <button
                autoFocus
                onClick={() => setOpen(false)}
                className="flex-1 p-3 rounded-lg border border-line text-white"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onConfirm();
                }}
                className="flex-1 p-3 rounded-lg bg-red-500 text-white font-bold"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
