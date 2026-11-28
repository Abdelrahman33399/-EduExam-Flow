// تصدير PDF: بنفتح صفحة طباعة نظيفة RTL، والمستخدم يختار «حفظ كـ PDF».
// ده بيضمن إن الحروف العربية تتشكل وتتوصل صح على أي جهاز.

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function printRosterPdf(rows, course) {
  const w = window.open('', '_blank');
  if (!w) return false;
  const body = rows
    .map(
      (r) => `<tr><td>${esc(r.order)}</td><td>${esc(String(r.seatNo).startsWith('مقاصة_') ? 'مقاصة' : r.seatNo)}</td><td>${esc(r.name)}</td><td>${esc(r.group)}</td>
      <td>${esc(r.attendanceLabel)}</td><td>${esc(r.grade ?? '')}</td><td>${esc(r.gradeText)}</td></tr>`,
    )
    .join('');
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(course.title)}</title>
  <style>
    body{font-family:'IBM Plex Sans Arabic','Tajawal',Arial,sans-serif;padding:24px;color:#111}
    h1{font-family:'Almarai','IBM Plex Sans Arabic',Arial,sans-serif;font-size:22px;margin:0 0 4px}
    p{margin:0 0 16px;color:#555;font-size:13px}
    table{border-collapse:collapse;width:100%;font-size:13px}
    th,td{border:1px solid #999;padding:6px 8px;text-align:right}
    th{background:#eee}
    @media print{body{padding:0}}
  </style></head><body>
  <h1>${esc(course.title)}</h1>
  <p>الدرجة العظمى: ${esc(course.maxGrade)} | عدد الطلاب: ${rows.length}</p>
  <table><thead><tr><th>الدور</th><th>رقم الجلوس</th><th>الاسم</th><th>المجموعة</th><th>الحضور</th><th>الدرجة</th><th>الدرجة كتابة</th></tr></thead>
  <tbody>${body}</tbody></table>
  <script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`);
  w.document.close();
  return true;
}
