import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';

export default function NotFound() {
  return (
    <PageTransition>
      <div className="card login stack">
        <h1>الصفحة مش موجودة</h1>
        <p className="muted">الرابط ده غير صحيح أو اتنقلت الصفحة.</p>
        <Link className="btn" to="/">رجوع للرئيسية</Link>
      </div>
    </PageTransition>
  );
}
