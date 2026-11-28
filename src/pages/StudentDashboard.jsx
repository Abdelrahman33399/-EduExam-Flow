import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { displaySeat } from '../utils/normalize';
import { readCourseTitles, watchCourse, watchMyEntry } from '../services/courseService';
import { COURSES, findCourse } from '../data/courses';

const STATUS = { waiting: ['بانتظار بدء اللجنة', 'badge'], live: ['مباشر', 'badge badge--live'], last: ['آخر دور', 'badge badge--warn'] };

function EmptyState({ title, children, onBack }) {
  return (
    <section className="card empty-state">
      <h2>{title}</h2>
      <p className="muted">{children}</p>
      {onBack && <button type="button" className="btn btn--outline" onClick={onBack}>رجوع واختيار مقرر آخر</button>}
    </section>
  );
}

function CommitteeView({ code, seatNo, onBack }) {
  const [course, setCourse] = useState(undefined);
  const [mine, setMine] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    const a = watchCourse(code, setCourse, setError);
    const b = watchMyEntry(code, seatNo, setMine, setError);
    return () => { a(); b(); };
  }, [code, seatNo]);

  if (error) return <EmptyState title="تعذر تحميل بيانات اللجنة" onBack={onBack}>تأكد من الاتصال بالإنترنت ثم حدّث الصفحة.</EmptyState>;
  if (course === undefined || mine === undefined) return <p className="muted">جاري التحميل…</p>;
  if (course === null) return <EmptyState title="لسه الدكتور مبدأش اللجنة" onBack={onBack}>اللجنة دي لسه ما اتفتحتش. هتظهر لك هنا أول ما الدكتور أو المعيد يبدأها.</EmptyState>;
  if (!course.total) return <EmptyState title="لسه مفيش كشف" onBack={onBack}>الدكتور لسه ما رفعش كشف الطلاب لهذا المقرر. ارجع بعد شوية.</EmptyState>;
  if (mine === null) {
    return <EmptyState title="لسه مفيش دور ليك في هذا المقرر" onBack={onBack}>رقم جلوسك مش موجود في كشف اللجنة دي حاليًا. لو بتمتحن فيه، اسأل الدكتور أو المعيد.</EmptyState>;
  }

  const total = course.total || 0;
  const percent = total ? Math.round((course.currentOrder / total) * 100) : 0;
  const remaining = Math.max(mine.order - course.currentOrder, 0);
  const [statusText, statusCls] = STATUS[course.status] || STATUS.waiting;
  const myTurn = course.currentOrder === mine.order;
  const done = course.currentOrder > mine.order;

  return (
    <div className="stack">
      {myTurn && <Alert kind="ok" title="دورك دلوقتي">ادخل اللجنة حالًا.</Alert>}
      {mine.attendance === 'absent' && <Alert kind="warn" title="متسجل غائب">لو ده غلط كلّم المعيد المسؤول.</Alert>}

      <section className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>متابعة اللجنة</h2>
          <span className={statusCls}>{statusText}</span>
        </div>
        <p className="muted">{course.title}{course.doctor ? ` · ${course.doctor}` : ''}</p>
        <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="تقدم اللجنة">
          <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginBlock: '6px 12px' }}>
          <span className="hint"><span className="num">{percent}%</span></span>
          <span className="hint">وصلت إلى <span className="num">{course.currentOrder}</span> من <span className="num">{total}</span></span>
        </div>
        <div className="kv"><span>داخل اللجنة الآن</span><strong>{course.currentLabel || 'لم يبدأ بعد'}</strong></div>
        <div className="kv"><span>الدور التالي</span><strong>{course.nextLabel || '-'}</strong></div>
      </section>

      <section className="card">
        <h2>دورك</h2>
        <div className="kv"><span>الاسم</span><strong>{mine.name}</strong></div>
        <div className="kv"><span>رقم الجلوس</span><strong><span className="num">{displaySeat(mine.seatNo)}</span></strong></div>
        <div className="kv"><span>رقم دورك</span><strong><span className="num">{mine.order}</span>{mine.group ? ` · مجموعة ${mine.group}` : ''}</strong></div>
        <div className="kv">
          <span>الحالة</span>
          <strong>{done ? 'انتهى دورك' : myTurn ? 'دورك الآن' : `متبقي ${remaining} قبل دورك`}</strong>
        </div>
      </section>
    </div>
  );
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [titles, setTitles] = useState({});
  const [active, setActive] = useState('');
  const ids = COURSES.map((c) => c.id);

  useEffect(() => {
    let live = true;
    readCourseTitles(ids).then((t) => { if (live) setTitles(t); }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const back = () => setActive('');

  return (
    <PageTransition>
      <div className="stack" style={{ maxWidth: 640, marginInline: 'auto' }}>
        <div>
          <h1>أهلًا {profile.name.split(' ')[0]}</h1>
          <p className="muted">رقم الجلوس <span className="num">{displaySeat(profile.seatNo)}</span></p>
        </div>
        {!active && (
          <section className="stack" aria-label="اختيار المقرر">
            <div>
              <h2 style={{ marginBottom: 4 }}>اختر المقرر</h2>
              <p className="muted" style={{ margin: 0 }}>اختار المقرر اللي داخل له الامتحان العملي.</p>
            </div>
            <div className="course-pick">
              {COURSES.map((c) => (
                <button type="button" key={c.id} className="card course-pick__item" onClick={() => setActive(c.id)}>
                  <strong>{titles[c.id] || c.title}</strong>
                  {c.doctor && <span className="muted">{c.doctor}</span>}
                </button>
              ))}
            </div>
          </section>
        )}
        {active && (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong>{titles[active] || findCourse(active)?.title}</strong>
            <button type="button" className="btn btn--sm btn--ghost" onClick={back}>تغيير المقرر</button>
          </div>
        )}
        {active && <CommitteeView key={active} code={active} seatNo={profile.seatNo} onBack={back} />}
      </div>
    </PageTransition>
  );
}
