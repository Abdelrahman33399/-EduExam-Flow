import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * نافذة تأكيد. requireText: كلمة لازم تتكتب عشان زر التأكيد يشتغل (للعمليات الكبيرة).
 */
export default function ConfirmDialog({ title, children, confirmLabel = 'تأكيد', danger = false, requireText = '', busy = false, onConfirm, onCancel }) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [busy, onCancel]);

  const ready = !requireText || typed.trim() === requireText;
  return createPortal(
    <div className="overlay overlay--center" onClick={() => !busy && onCancel()}>
      <div className="palette confirm" role="alertdialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <div className="confirm__body">{children}</div>
        {requireText && (
          <div className="field">
            <label htmlFor="confirm-text">للتأكيد اكتب كلمة «{requireText}»</label>
            <input id="confirm-text" className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </div>
        )}
        <div className="row">
          <button type="button" className={`btn${danger ? ' btn--danger' : ''}`} style={{ flex: 1 }} disabled={busy || !ready} onClick={onConfirm}>
            {busy ? 'جاري التنفيذ…' : confirmLabel}
          </button>
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={onCancel}>إلغاء</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
