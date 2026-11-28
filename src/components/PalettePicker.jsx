import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { PaletteIcon } from './Icons';
import { THEMES } from '../data/themes';
import { useTheme } from '../context/ThemeContext';

/**
 * زر باليت واحد → كارت بوب أب فيه الاتجاهات الأربعة.
 * الضغط على اتجاه = معاينة حية على الموقع ورا الكارت (خلفية بلور خفيف).
 * «حفظ» يثبّت الاختيار في الداتابيز على كل الصفحات، و«إلغاء» يرجّع اللي كان.
 */
export default function PalettePicker() {
  const { theme, mode, savedTheme, previewTheme, cancelPreview, saveTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => { cancelPreview(); setOpen(false); setError(''); };
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await saveTheme(theme);
      setOpen(false);
    } catch {
      setError('تعذر حفظ الاختيار. تأكد من الاتصال وحاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  // قفل تمرير الصفحة ورا النافذة + إغلاق بزر Esc
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // النافذة بتتعرض على document.body (Portal): الهيدر عنده backdrop-filter وده كان بيحبس
  // العنصر الثابت جواه فيطلع الكارت والبلور مكسورين على الديسك توب.
  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={close}>
          <motion.div
            className="palette" role="dialog" aria-modal="true" aria-label="اتجاهات الألوان"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>اتجاه الألوان</h2>
            <p className="muted">اختر الاتجاه المناسب وسيظهر على الموقع فورًا.</p>
            <div role="radiogroup" aria-label="الاتجاهات">
              {THEMES.map((t) => (
                <motion.button
                  key={t.id} type="button" role="radio" aria-checked={theme === t.id} className="theme-opt"
                  whileTap={{ scale: 0.98 }} onClick={() => previewTheme(t.id)}
                >
                  <span className="swatches">
                    {(mode === 'dark' ? t.swatchDark : t.swatch).map((c) => <i key={c} style={{ background: c }} />)}
                  </span>
                  <span><b>{t.name}</b><small>{t.desc}</small></span>
                  {theme === t.id && <span className="check" aria-hidden="true">✓</span>}
                </motion.button>
              ))}
            </div>
            {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
            <div className="row" style={{ marginTop: 12 }}>
              <button type="button" className="btn" style={{ flex: 1 }} onClick={save} disabled={busy || theme === savedTheme}>
                {busy ? 'جاري الحفظ…' : 'حفظ'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={close}>إلغاء</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="اختيار اتجاه الألوان" aria-haspopup="dialog">
        <PaletteIcon />
      </button>
      {createPortal(dialog, document.body)}
    </>
  );
}