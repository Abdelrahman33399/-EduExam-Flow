import { MoonIcon, SunIcon } from './Icons';
import { useTheme } from '../context/ThemeContext';

export default function ModeToggle() {
  const { mode, toggleMode } = useTheme();
  const dark = mode === 'dark';
  return (
    <button type="button" className="icon-btn" onClick={() => toggleMode().catch(() => {})} aria-label={dark ? 'الوضع الفاتح' : 'الوضع الداكن'} aria-pressed={dark}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
