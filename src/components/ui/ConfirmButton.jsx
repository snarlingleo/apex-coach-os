export default function ConfirmButton({
  onConfirm,
  label = 'Supprimer',
  message = 'Confirmer la suppression ?',
  className = 'text-red-400 text-xs'
}) {
  return (
    <button
      className={className}
      onClick={() => {
        if (window.confirm(message)) onConfirm();
      }}
    >
      {label}
    </button>
  );
}
