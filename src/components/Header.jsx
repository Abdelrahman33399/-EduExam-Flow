import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PalettePicker from './PalettePicker';
import ModeToggle from './ModeToggle';

export default function Header() {
  const { role, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);

  // القائمة بتتقفل لما الصفحة تتغير، أو بزر Esc، أو بالضغط خارج الهيدر
  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e) => { if (headerRef.current && !headerRef.current.contains(e.target)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const onLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="header" ref={headerRef}>
      <div className="container header__inner">
        <Link to="/" className="brand" aria-label="EduExam Flow، الرئيسية">
          <span className="brand__mark">E</span>
          <span>
            <span className="brand__name">EduExam Flow</span>
            <span className="brand__sub">لجان الامتحانات العملية</span>
          </span>
        </Link>

        <button type="button" className="menu-btn" aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={open} aria-controls="header-menu" onClick={() => setOpen((v) => !v)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <div id="header-menu" className={`header__menu${open ? ' is-open' : ''}`}>
        <nav className="nav" aria-label="التنقل الرئيسي">
          <NavLink to="/" end>الرئيسية</NavLink>
          <NavLink to="/about">عن النظام</NavLink>
          {/* زر لوحة التحكم بيظهر لصاحب الدور بس: الطالب مش بيشوف لوحة المعيد خالص */}
          {role === 'student' && <NavLink to="/student">متابعة اللجنة</NavLink>}
          {role === 'staff' && <NavLink to="/staff">لوحة إدارة المقرر</NavLink>}
        </nav>

        <div className="header__actions">
          {!role && (
            <>
              <Link className="btn btn--sm" to="/login?as=student">دخول كطالب</Link>
              <Link className="btn btn--sm btn--outline" to="/login?as=staff">دخول كمعيد/دكتور</Link>
            </>
          )}
          {role && (
            <>
              <span className="muted" style={{ fontSize: 13, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.name}</span>
              <button type="button" className="btn btn--sm btn--ghost" onClick={onLogout}>خروج</button>
            </>
          )}
          <PalettePicker />
          <ModeToggle />
        </div>
        </div>
      </div>
    </header>
  );
}