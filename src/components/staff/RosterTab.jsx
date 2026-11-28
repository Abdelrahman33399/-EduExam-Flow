import { useRef, useState } from 'react';
import Alert from '../Alert';
import ConfirmDialog from '../ConfirmDialog';
import { displaySeat } from '../../utils/normalize';
import { parseRosterFile, downloadRosterTemplate } from '../../utils/excel';
import { DEFAULT_STUDENTS } from '../../data/defaultStudents';
import { addStudents, appendRoster, removeStudents, saveRoster, updateCourse } from '../../services/courseService';

export default function RosterTab({ course, roster, notify }) {
  const inputRef = useRef(null);
  const [parsed, setParsed] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState(course.title);
  const [maxGrade, setMaxGrade] = useState(String(course.maxGrade));
  const [mode, setMode] = useState('replace');
  const [ask, setAsk] = useState(null); // { type: 'all' } أو { type: 'one', student }

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const result = await parseRosterFile(file);
      if (!result.students.length) setError('الملف مفيهوش طلاب. تأكد من عمودي «رقم الجلوس» و«الاسم».');
      else setParsed(result);
    } catch {
      setError('معرفناش نقرأ الملف. استخدم ملف Excel (xlsx) أو CSV.');
    }
  };

  const confirm = async () => {
    setBusy(true); setError('');
    try {
      if (mode === 'append' && roster.length) {
        const r = await appendRoster(course, parsed.students, roster);
        notify(r.skipped ? `تمت إضافة ${r.added} طالب وتخطي ${r.skipped} موجودين` : `تمت إضافة ${r.added} طالب`);
      } else {
        await saveRoster(course.code, parsed.students, roster);
        notify(`تم رفع الكشف (${parsed.students.length} طالب)`);
      }
      setParsed(null);
    } catch (e) {
      setError(e.code === 'permission-denied' ? 'تعذر رفع الكشف: يوجد رقم جلوس مسجل باسم مختلف في مقرر آخر. راجع الأسماء وحاول مرة أخرى.' : 'حصل خطأ أثناء الرفع. حاول تاني.');
    } finally { setBusy(false); }
  };

  const addDefaults = async () => {
    setBusy(true); setError('');
    try { const n = await addStudents(course.code, roster, DEFAULT_STUDENTS); notify(n ? `تمت إضافة ${n} طالب افتراضي` : 'الطلبة الافتراضيين موجودين بالفعل'); }
    catch { setError('تعذرت الإضافة. تأكد من الاتصال وحاول مرة أخرى.'); }
    finally { setBusy(false); }
  };

  const doRemove = async () => {
    setBusy(true); setError('');
    try {
      const list = ask.type === 'all' ? roster : [ask.student];
      await removeStudents(course, roster, list);
      notify(ask.type === 'all' ? 'تم حذف الكشف كله' : `تم حذف ${ask.student.name.split(' ')[0]}`);
      setAsk(null);
    } catch {
      setError('تعذر الحذف. تأكد من الاتصال وحاول مرة أخرى.');
      setAsk(null);
    } finally { setBusy(false); }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    const max = Number(maxGrade);
    if (!title.trim() || !(max > 0)) { setError('اكتب اسم المقرر ودرجة عظمى أكبر من صفر.'); return; }
    try { await updateCourse(course.code, { title: title.trim(), maxGrade: max }); notify('تم حفظ إعدادات المقرر'); setError(''); }
    catch { setError('تعذر حفظ الإعدادات.'); }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>إعدادات المقرر</h2>
        <form onSubmit={saveSettings} className="toolbar">
          <div className="grid grid--2">
            <div className="field"><label htmlFor="ct">اسم المقرر</label><input id="ct" className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div className="field"><label htmlFor="cm">الدرجة العظمى</label><input id="cm" className="input input--num" inputMode="decimal" value={maxGrade} onChange={(e) => setMaxGrade(e.target.value)} /></div>
          </div>
          <button className="btn" style={{ marginBottom: 14 }}>حفظ</button>
        </form>
      </section>

      <section className="card">
        <h2>رفع كشف الطلاب (Excel)</h2>
        <p className="muted">الأعمدة: «رقم الجلوس» و«الاسم» (مطلوبين)، و«المجموعة» و«الدور» (اختياريين). لو الدور مش مكتوب بيتوزع بالترتيب. رفع كشف جديد بيستبدل القديم.</p>
        <div className="actions">
          <button className="btn" onClick={() => inputRef.current?.click()}>اختيار ملف الكشف</button>
          <button className="btn btn--ghost" onClick={downloadRosterTemplate}>تحميل نموذج جاهز</button>
          <button className="btn btn--ghost" onClick={addDefaults} disabled={busy}>إضافة الطلبة الافتراضيين (الفريق)</button>
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={onFile} />
        </div>
        {error && <div style={{ marginTop: 12 }}><Alert title="تنبيه">{error}</Alert></div>}
        {parsed && (
          <div className="stack" style={{ marginTop: 14 }}>
            <Alert kind="info" title={`جاهز للرفع: ${parsed.students.length} طالب`}>
              {!roster.length && 'راجع العدد وأكد.'}
              {roster.length > 0 && mode === 'replace' && 'الكشف الحالي هيتستبدل. الطلاب اللي مش في الكشف الجديد هتتحذف درجاتهم وحضورهم. واللي موجودين فيه بيرجع حضورهم «لم يُسجل» ودرجاتهم بتفضل.'}
              {roster.length > 0 && mode === 'append' && 'الطلاب الجدد هيتضافوا بعد الموجودين. اللي رقم جلوسه موجود بالفعل بيتساب زي ما هو من غير تغيير.'}
            </Alert>
            {roster.length > 0 && (
              <div className="mode-switch" role="group" aria-label="طريقة الرفع">
                <button type="button" aria-pressed={mode === 'replace'} onClick={() => setMode('replace')}>استبدال الكشف الحالي</button>
                <button type="button" aria-pressed={mode === 'append'} onClick={() => setMode('append')}>إضافة للكشف الحالي</button>
              </div>
            )}
            {parsed.errors.length > 0 && (
              <Alert kind="warn" title={`تم تجاهل ${parsed.errors.length} سطر`}>
                <ul style={{ margin: 0, paddingInlineStart: 18 }}>{parsed.errors.slice(0, 8).map((m) => <li key={m}>{m}</li>)}</ul>
              </Alert>
            )}
            <div className="actions">
              <button className="btn btn--success" onClick={confirm} disabled={busy}>{busy ? 'جاري الرفع…' : roster.length && mode === 'append' ? 'تأكيد الإضافة' : 'تأكيد الرفع'}</button>
              <button className="btn btn--ghost" onClick={() => setParsed(null)} disabled={busy}>إلغاء</button>
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>الكشف الحالي ({roster.length})</h2>
          {roster.length > 0 && <button className="btn btn--sm btn--danger" onClick={() => setAsk({ type: 'all' })}>حذف الكشف كله</button>}
        </div>
        {roster.length === 0 ? <p className="muted">لسه مفيش كشف مرفوع.</p> : (
          <div className="roster-scroll" tabIndex={0} aria-label="جدول الكشف">
          <table className="table table--roster">
            <thead><tr><th>الدور</th><th>رقم الجلوس</th><th>الاسم</th><th>المجموعة</th><th></th></tr></thead>
            <tbody>
              {roster.map((s) => (
                <tr key={s.seatNo}>
                  <td data-label="الدور"><span className="num">{s.order}</span></td>
                  <td data-label="رقم الجلوس"><span className="num">{displaySeat(s.seatNo)}</span></td>
                  <td data-label="الاسم" className="name">{s.name}</td>
                  <td data-label="المجموعة">{s.group || '-'}</td>
                  <td className="act"><button className="btn btn--sm btn--ghost" onClick={() => setAsk({ type: 'one', student: s })} aria-label={`حذف ${s.name}`}>حذف</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </section>
      {ask && (
        <ConfirmDialog
          title={ask.type === 'all' ? 'حذف الكشف كله؟' : 'حذف الطالب؟'}
          confirmLabel={ask.type === 'all' ? `حذف ${roster.length} طالب` : 'حذف الطالب'}
          danger
          requireText={ask.type === 'all' ? 'حذف' : ''}
          busy={busy}
          onConfirm={doRemove}
          onCancel={() => setAsk(null)}
        >
          {ask.type === 'all' ? (
            <>
              <p style={{ margin: 0 }}>هيتم حذف كل طلاب مقرر «{course.title}» ({roster.length} طالب).</p>
              <ul>
                <li>هتتحذف درجاتهم وتفقيطها.</li>
                <li>هيتحذف حضورهم وحالة النداء.</li>
                <li>هيرجع شريط اللجنة للصفر عند الطلاب.</li>
                <li>الحذف نهائي ومفيش رجوع. بعده تقدر ترفع كشف جديد.</li>
              </ul>
            </>
          ) : (
            <>
              <p style={{ margin: 0 }}>هيتم حذف «{ask.student.name}» (رقم جلوس <span className="num">{displaySeat(ask.student.seatNo)}</span>) من هذا المقرر.</p>
              <ul>
                <li>هتتحذف درجته وحضوره في هذا المقرر.</li>
                <li>الباقيين بيتعاد ترقيمهم تلقائيًا.</li>
              </ul>
            </>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
