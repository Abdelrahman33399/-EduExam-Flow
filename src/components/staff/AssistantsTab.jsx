import { useEffect, useState } from 'react';
import Alert from '../Alert';
import { removeAssistant, saveAssistant, watchAssistants } from '../../services/courseService';
import { generatePasscode } from '../../utils/sha256';

/** إدارة المعيدين: للدكتور فقط. الرمز بيظهر مرة واحدة بعد الحفظ لأنه بيتخزن hash بس */
export default function AssistantsTab({ course, notify }) {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [passcode, setPasscode] = useState(generatePasscode);
  const [shown, setShown] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => watchAssistants(course.code, setList, () => setError('تعذر تحميل المعيدين.')), [course.code]);

  const add = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      await saveAssistant(course.code, name, passcode);
      setShown({ name: name.trim(), passcode });
      setName(''); setPasscode(generatePasscode());
      notify('تم حفظ المعيد');
    } catch (err) { setError(err.message || 'تعذر الحفظ.'); }
    finally { setBusy(false); }
  };

  const remove = async (item) => {
    setError('');
    try { await removeAssistant(course.code, item.id); notify('تم حذف المعيد'); }
    catch { setError('تعذر الحذف.'); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(shown.passcode); notify('تم نسخ الرمز'); } catch { notify('انسخ الرمز يدويًا'); }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>إضافة معيد</h2>
        <p className="muted">اختياري. أضف معيدك ليدخل بنفس صلاحياتك في الحضور والدرجات.</p>
        <form onSubmit={add} noValidate>
          <div className="field"><label htmlFor="ta-name">اسم المعيد</label><input id="ta-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></div>
          <div className="field">
            <label htmlFor="ta-pass">رمز دخول المعيد</label>
            <div className="grade-box">
              <input id="ta-pass" className="input input--num" style={{ maxWidth: 'none', flex: 1 }} value={passcode} onChange={(e) => setPasscode(e.target.value)} autoComplete="off" />
              <button type="button" className="btn btn--ghost" onClick={() => setPasscode(generatePasscode())}>رمز جديد</button>
            </div>
            <span className="hint">8 رموز على الأقل.</span>
          </div>
          {error && <div style={{ marginBottom: 14 }}><Alert title="تنبيه">{error}</Alert></div>}
          <button className="btn" disabled={busy || !name.trim() || !passcode.trim()}>{busy ? 'جاري الحفظ…' : 'حفظ المعيد'}</button>
        </form>
      </section>

      {shown && (
        <Alert kind="ok" title={`اتحفظ ${shown.name}`}>
          ابعت للمعيد الرمز ده دلوقتي، مش هيظهر تاني: <strong className="num" style={{ display: 'inline-block', color: 'var(--text)' }}>{shown.passcode}</strong>
          <div className="actions" style={{ marginTop: 8 }}>
            <button className="btn btn--sm" onClick={copy}>نسخ الرمز</button>
            <button className="btn btn--sm btn--ghost" onClick={() => setShown(null)}>إخفاء</button>
          </div>
        </Alert>
      )}

      <section>
        <h2>معيدين المقرر ({list.length})</h2>
        {list.length === 0 ? <p className="muted">لسه مفيش معيدين.</p> : list.map((t) => (
          <div className="card card--flat row" key={t.id} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <strong>{t.name}</strong>
            <button className="btn btn--sm btn--danger" onClick={() => remove(t)}>حذف</button>
          </div>
        ))}
      </section>
    </div>
  );
}