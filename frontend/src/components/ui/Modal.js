import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, title, children, onClose }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!open) {
      setShown(false);
      return undefined;
    }
    const id = requestAnimationFrame(() => setShown(true));
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={`modal${shown ? ' is-open' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" type="button" aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
        <p className="modal-title" id="modal-title">{title}</p>
        {children}
      </div>
    </div>
  );
}
