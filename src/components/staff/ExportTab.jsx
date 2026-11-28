import { exportRosterXlsx } from '../../utils/excel';
import { printRosterPdf } from '../../utils/printReport';
import Alert from '../Alert';
import { useState } from 'react';

const ATT = { present: 'حاضر', absent: 'غائب', pending: 'لم يسجل' };

export default function ExportTab({ course, roster, grades }) {
  const [blocked, setBlocked] = useState(false);
  const rows = roster.map((s) => ({
    ...s,
    attendanceLabel: ATT[s.attendance] || ATT.pending,
    grade: grades[s.seatNo]?.absent ? 'غائب' : grades[s.seatNo]?.grade,
    gradeText: grades[s.seatNo]?.gradeText || '',
  }));
  const graded = rows.filter((r) => r.grade !== undefined && r.grade !== null).length;

  return (
    <div className="stack">
      <section className="card">
        <h2>تصدير الكشف النهائي</h2>
        <div className="kv"><span>عدد الطلاب</span><strong><span className="num">{rows.length}</span></strong></div>
        <div className="kv"><span>اللي اترصدت درجاتهم</span><strong><span className="num">{graded} / {rows.length}</span></strong></div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn" disabled={!rows.length} onClick={() => exportRosterXlsx(rows, course.title)}>تحميل Excel</button>
          <button className="btn btn--outline" disabled={!rows.length} onClick={() => setBlocked(!printRosterPdf(rows, course))}>تصدير PDF</button>
        </div>
        <p className="hint" style={{ marginTop: 10 }}>الـPDF بيفتح صفحة طباعة، اختار منها «حفظ كـ PDF» عشان الحروف العربية تظهر مظبوطة.</p>
      </section>
      {blocked && <Alert kind="warn" title="المتصفح منع النافذة">اسمح بالنوافذ المنبثقة للموقع وجرّب تاني.</Alert>}
    </div>
  );
}
