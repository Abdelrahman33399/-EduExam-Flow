import { useState } from 'react';
import { displaySeat } from '../../utils/normalize';
import { markAbsentWithGrade, saveGrade } from '../../services/courseService';
import { tafqeet } from '../../utils/tafqeet';

function GradeRow({ student, saved, course, notify }) {
  const [value, setValue] = useState(saved?.grade ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const num = /^\d+(\.\d{1,2})?$/.test(String(value).trim()) ? Number(value) : null;
  const preview = error || num === null || num > course.maxGrade ? null : tafqeet(num);
  const isAbsent = student.attendance === 'absent' || saved?.absent;
  const dirty = String(value) !== String(saved?.grade ?? '');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await saveGrade(course.code, student.seatNo, value, course.maxGrade, student.attendance === 'absent'); notify(`تم حفظ درجة ${student.name.split(' ')[0]}`); }
    catch (err) { setError(err.message || 'تعذر الحفظ.'); }
    finally { setBusy(false); }
  };

  const absent = async () => {
    setBusy(true); setError('');
    try { await markAbsentWithGrade(course.code, student.seatNo); setValue(''); notify(`تم تسجيل ${student.name.split(' ')[0]} غائب`); }
    catch { setError('تعذر تسجيل الغياب.'); }
    finally { setBusy(false); }
  };

  return (
    <tr>
      <td data-label="الدور"><span className="num">{student.order}</span></td>
      <td data-label="رقم الجلوس"><span className="num">{displaySeat(student.seatNo)}</span></td>
      <td data-label="الاسم" className="full">{student.name}{isAbsent && <> <span className="badge badge--bad">غائب</span></>}</td>
      <td className="full" data-label={`الدرجة (من ${course.maxGrade})`}>
        <form className="grade-box" onSubmit={submit}>
          <input className="input input--num" inputMode="decimal" autoComplete="off" placeholder="0" aria-label={`درجة ${student.name}`} value={value} onChange={(e) => { setValue(e.target.value); setError(''); }} />
          <button className="btn btn--sm" disabled={busy || !dirty || String(value).trim() === ''}>حفظ</button>
          <button type="button" className="btn btn--sm btn--ghost" disabled={busy || saved?.absent} onClick={absent}>غائب</button>
        </form>
        {error ? <span className="grade-text" style={{ color: 'var(--danger)' }}>{error}</span> : <span className="grade-text">{preview || (dirty ? '' : saved?.gradeText) || ''}</span>}
      </td>
    </tr>
  );
}

export default function GradesTab({ course, roster, grades, notify }) {
  if (!roster.length) return <p className="muted">ارفع الكشف الأول من تبويب «الكشف».</p>;
  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>رصد الدرجات</h2>
        <span className="badge">الدرجة العظمى <span className="num">{course.maxGrade}</span></span>
      </div>
      <table className="table">
        <thead><tr><th>الدور</th><th>رقم الجلوس</th><th>الاسم</th><th>الدرجة والتفقيط</th></tr></thead>
        <tbody>{roster.map((s) => <GradeRow key={s.seatNo + String(grades[s.seatNo]?.grade) + String(grades[s.seatNo]?.absent)} student={s} saved={grades[s.seatNo]} course={course} notify={notify} />)}</tbody>
      </table>
    </div>
  );
}