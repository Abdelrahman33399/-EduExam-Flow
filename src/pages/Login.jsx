import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import Field from '../components/Field';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { COURSES } from '../data/courses';
import { describeError } from '../utils/errorInfo';

const ERRORS = {};

export default function Login() {
  const [params, setParams] = useSearchParams();
  const { role, status, loginStudent, loginStaff } = useAuth();
  const tab = params.get('as') === 'staff' ? 'staff' : 'student';

  const [name, setName] = useState('');
  const [seat, setSeat] = useState('');
  const [courseId, setCourseId] = useState('');
  const [password, setPassword] = useState('');
  const [staffRole, setStaffRole] = useState('doctor');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (role) return <Navigate to={role === 'staff' ? '/staff' : '/student'} replace />;

  const fail = (e) => {
    const titles = { SEAT_NOT_FOUND: 'رقم الجلوس غير موجود', BAD_PASSWORD: 'كلمة السر غير صحيحة' };
    if (e?.name === 'AuthError' || titles[e.code] || ERRORS[e.code]) {
      setError({ title: titles[e.code] || 'تعذر الدخول', text: ERRORS[e.code] || e.message });
    } else {
      console.error('[EduExam] login:', e?.code || '', e?.message || e, e);
      const info = describeError(e);
      setError({ title: 'تعذر الدخول', text: `${info.text} (${info.code})` });
    }
  };
  const switchTab = (t) => { setParams({ as: t }); setError(null); };

  const submitStudent = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await loginStudent(name, seat); } catch (err) { fail(err); } finally { setBusy(false); }
  };

  const submitStaff = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await loginStaff(name, courseId, password, staffRole); } catch (err) { fail(err); } finally { setBusy(false); }
  };

  const passField = (label) => (
    <div className="field">
      <label htmlFor="pw">{label}</label>
      <div className="pass-wrap">
        <input id="pw" className="input input--num" type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" required />
        <button type="button" className="pass-toggle" onClick={() => setShowPass((v) => !v)}>{showPass ? 'إخفاء' : 'إظهار'}</button>
      </div>
    </div>
  );

  return (
    <PageTransition>
      <div className="auth-wrap">
        <div className="card auth-card">
          <div className="auth-head">
            <div className="brand__mark" aria-hidden="true">E</div>
            <h1>تسجيل الدخول</h1>
            <p className="muted">{tab === 'student' ? 'تابع دورك في اللجنة لحظة بلحظة' : 'إدارة الحضور والدرجات للمقرر'}</p>
          </div>

          <div className="segmented" role="tablist" aria-label="نوع الدخول">
            <span className="segmented__pill" data-tab={tab} />
            <button type="button" role="tab" aria-selected={tab === 'student'} onClick={() => switchTab('student')}>طالب</button>
            <button type="button" role="tab" aria-selected={tab === 'staff'} onClick={() => switchTab('staff')}>دكتور / معيد</button>
          </div>

          {tab === 'student' ? (
            <form onSubmit={submitStudent} noValidate>
              <Field label="اسم الطالب" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="الاسم كما في الكشف" required />
              <Field label="رقم الجلوس" value={seat} onChange={(e) => setSeat(e.target.value)} autoComplete="off" placeholder="رقم الجلوس أو كلمة «مقاصة»" required />
              {error && <div style={{ marginBottom: 14 }}><Alert title={error.title}>{error.text}</Alert></div>}
              <button className="btn btn--block" disabled={busy || (status === 'loading' || status === 'unconfigured') || !name.trim() || !seat.trim()}>{busy ? 'جاري التحقق…' : 'دخول'}</button>
            </form>
          ) : (
            <form onSubmit={submitStaff} noValidate>
              <Field label="الاسم" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              <div className="field">
                <label htmlFor="course">المقرر</label>
                <select id="course" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
                  <option value="">اختر المقرر</option>
                  {COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="role">الصفة</label>
                <select id="role" className="input" value={staffRole} onChange={(e) => { setStaffRole(e.target.value); setPassword(''); }}>
                  <option value="doctor">دكتور المقرر</option>
                  <option value="ta">معيد المقرر</option>
                </select>
              </div>
              {passField(staffRole === 'ta' ? 'رمز المعيد' : 'كلمة سر المقرر')}
              {error && <div style={{ marginBottom: 14 }}><Alert title={error.title}>{error.text}</Alert></div>}
              <button className="btn btn--block" disabled={busy || (status === 'loading' || status === 'unconfigured') || !name.trim() || !courseId || !password.trim()}>{busy ? 'جاري التحقق…' : 'دخول'}</button>
            </form>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
