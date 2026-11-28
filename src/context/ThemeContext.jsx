import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_MODE, DEFAULT_THEME, isValidMode, isValidTheme } from '../data/themes';
import { useAuth } from './AuthContext';
import { savePrefs, watchPrefs } from '../services/prefsService';

const ThemeContext = createContext(null);
const LS_KEY = 'eduexam.prefs';

function readLocal() {
  try {
    const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    return {
      theme: isValidTheme(p.theme) ? p.theme : DEFAULT_THEME,
      mode: isValidMode(p.mode) ? p.mode : DEFAULT_MODE,
    };
  } catch {
    return { theme: DEFAULT_THEME, mode: DEFAULT_MODE };
  }
}

function apply({ theme, mode }) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  root.style.colorScheme = mode;
}

/**
 * الثيم المحفوظ = (theme, mode). المعاينة (preview) مؤقتة لحد ما المستخدم يضغط حفظ.
 * الحفظ بيروح للداتابيز (prefs/{uid}) ولنسخة محلية للتحميل السريع بدون وميض.
 */
export function ThemeProvider({ children }) {
  const { uid } = useAuth();
  const [saved, setSaved] = useState(readLocal);
  const [preview, setPreview] = useState(null);
  const active = preview || saved;

  useEffect(() => apply(active), [active]);

  // مزامنة من الداتابيز لما الجلسة تجهز
  useEffect(() => {
    if (!uid) return undefined;
    return watchPrefs(uid, (p) => {
      if (p && isValidTheme(p.theme) && isValidMode(p.mode)) {
        const next = { theme: p.theme, mode: p.mode };
        setSaved(next);
        localStorage.setItem(LS_KEY, JSON.stringify(next));
      }
    });
  }, [uid]);

  const persist = useCallback(
    async (next) => {
      setSaved(next);
      localStorage.setItem(LS_KEY, JSON.stringify(next));
      if (uid) await savePrefs(uid, next);
    },
    [uid],
  );

  const value = useMemo(
    () => ({
      theme: active.theme,
      mode: active.mode,
      savedTheme: saved.theme,
      previewing: Boolean(preview),
      previewTheme: (id) => setPreview({ theme: id, mode: saved.mode }),
      cancelPreview: () => setPreview(null),
      saveTheme: async (id) => { setPreview(null); await persist({ theme: id, mode: saved.mode }); },
      toggleMode: () => persist({ theme: saved.theme, mode: saved.mode === 'light' ? 'dark' : 'light' }),
    }),
    [active, saved, preview, persist],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
