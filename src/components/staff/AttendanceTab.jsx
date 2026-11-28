import { useState } from 'react';
import Alert from '../Alert';
import { displaySeat } from '../../utils/normalize';
import { callStudent, setAttendance, updateCourse } from '../../services/courseService';

export default function AttendanceTab({ course, roster, notify }) {
  const [error, setError] = useState('');
  const run = async (fn, okMsg) => {
    setError('');
    try { await fn(); if (okMsg) notify(okMsg); } catch { setError('تعذر تنفيذ العملية. اتأكد من الاتصال.'); }
  };

  const nextPending = roster.find((s) => s.order > course.currentOrder && s.attendance !== 'absent');
  const present = roster.filter((s) => s.attendance === 'present').length;
  const absent = roster.filter((s) => s.attendance === 'absent').length;

  return (
    <div className="stack">
      <section className="card">
        <h2>حالة اللجنة</h2>
        <div className="kv"><span>داخل اللجنة الآن</span><strong>{course.currentLabel || 'لم يبدأ بعد'}</strong></div>
        <div className="kv"><span>الدور التالي</span><strong>{course.nextLabel || '-'}</strong></div>
        <div className="kv"><span>الحضور</span><strong>{present} حاضر · {absent} غائب · من {roster.length}</strong></div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn" disabled={!nextPending} onClick={() => run(() => callStudent(course.code, roster, nextPending.order), 'تم نداء الدور التالي')}>نداء الدور التالي</button>
          <button className="btn btn--ghost" disabled={!course.currentOrder} onClick={() => run(() => updateCourse(course.code, { currentOrder: 0, currentLabel: '', nextLabel: roster[0] ? `${roster[0].name}${roster[0].group ? ` · مجموعة ${roster[0].group}` : ''}` : '', status: 'waiting' }), 'تمت إعادة اللجنة للبداية')}>إعادة من البداية</button>
        </div>
      </section>
      {error && <Alert title="خطأ">{error}</Alert>}

      {roster.length === 0 ? <p className="muted">ارفع الكشف الأول من تبويب «الكشف».</p> : (
        <table className="table">
          <thead><tr><th>الدور</th><th>رقم الجلوس</th><th>الاسم</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>
            {roster.map((s) => (
              <tr key={s.seatNo} className={`${s.order === course.currentOrder ? 'is-current' : ''} ${s.attendance === 'absent' ? 'is-absent' : ''}`}>
                <td data-label="الدور"><span className="num">{s.order}</span></td>
                <td data-label="رقم الجلوس"><span className="num">{displaySeat(s.seatNo)}</span></td>
                <td data-label="الاسم" className="full">{s.name}{s.group ? ` · ${s.group}` : ''}</td>
                <td data-label="الحالة">
                  {s.order === course.currentOrder ? <span className="badge badge--live">داخل اللجنة</span>
                    : s.attendance === 'present' ? <span className="badge badge--live">حاضر</span>
                    : s.attendance === 'absent' ? <span className="badge badge--bad">غائب</span>
                    : <span className="badge">لم يسجل</span>}
                </td>
                <td className="full">
                  <div className="actions">
                    <button className="btn btn--sm btn--outline" onClick={() => run(() => setAttendance(course.code, s.seatNo, 'present'))}>حاضر</button>
                    <button className="btn btn--sm btn--ghost" onClick={() => run(() => setAttendance(course.code, s.seatNo, 'absent'))}>غائب</button>
                    <button className="btn btn--sm" onClick={() => run(() => callStudent(course.code, roster, s.order), 'تم النداء')}>نداء</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
