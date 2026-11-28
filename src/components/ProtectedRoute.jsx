import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * يحمي المسار حسب الدور:
 *  - زائر ← يتحوّل لصفحة الدخول المناسبة.
 *  - دور غير مسموح (طالب على مسار المعيد أو العكس) ← يرجع للرئيسية، حتى لو غيّر الـ URL.
 * الحماية الحقيقية للبيانات في firestore.rules، ودي طبقة واجهة فوقها.
 */
export default function ProtectedRoute({ role, children }) {
  const { status, role: current } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <p className="container page muted">جاري التحميل…</p>;
  if (!current) return <Navigate to={`/login?as=${role}`} replace state={{ from: location.pathname }} />;
  if (current !== role) return <Navigate to="/" replace />;
  return children;
}
