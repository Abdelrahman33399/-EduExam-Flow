import * as XLSX from 'xlsx';
import { normalizeSeat, normalizeName, toLatinDigits, seatKey, displaySeat } from './normalize';

const HEADERS = {
  seatNo: ['رقم الجلوس', 'رقم جلوس', 'الرقم', 'seat', 'seatno', 'seat no', 'seat number', 'id'],
  name: ['الاسم', 'اسم الطالب', 'اسم', 'name', 'student name'],
  group: ['المجموعة', 'مجموعة', 'الشعبة', 'group'],
  order: ['الدور', 'الترتيب', 'order', 'turn'],
};

function pick(row, keys) {
  for (const k of Object.keys(row)) {
    if (keys.map(normalizeName).includes(normalizeName(k))) return row[k];
  }
  return '';
}

/**
 * يقرأ ملف Excel/CSV ويرجع { students, errors }
 * الأعمدة المطلوبة: رقم الجلوس + الاسم. الاختياري: المجموعة، الدور.
 */
export async function parseRosterFile(file) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  const errors = [];
  const seen = new Set();
  const students = [];

  rows.forEach((row, i) => {
    const line = i + 2;
    const name = String(pick(row, HEADERS.name)).replace(/\s+/g, ' ').trim();
    const seatNo = seatKey(name, pick(row, HEADERS.seatNo));
    if (!seatNo && !name) return;
    if (!seatNo || !name) {
      errors.push(`السطر ${line}: رقم الجلوس أو الاسم ناقص`);
      return;
    }
    if (/[/\s]/.test(seatNo)) {
      errors.push(`السطر ${line}: رقم الجلوس «${seatNo}» فيه رموز غير مسموحة`);
      return;
    }
    if (seen.has(seatNo)) {
      errors.push(`السطر ${line}: رقم الجلوس ${seatNo} مكرر`);
      return;
    }
    seen.add(seatNo);
    const group = String(pick(row, HEADERS.group)).trim();
    const orderRaw = Number(toLatinDigits(pick(row, HEADERS.order)));
    students.push({ seatNo, name, group, order: Number.isFinite(orderRaw) && orderRaw > 0 ? orderRaw : null });
  });

  // الدور: لو مش مكتوب يتوزع بالترتيب
  students.forEach((s, i) => {
    if (!s.order) s.order = i + 1;
  });
  students.sort((a, b) => a.order - b.order);
  return { students, errors };
}

/** تصدير الكشف بالدرجات إلى Excel */
export function exportRosterXlsx(rows, courseTitle) {
  const data = rows.map((r) => ({
    'الدور': r.order,
    'رقم الجلوس': displaySeat(r.seatNo),
    'الاسم': r.name,
    'المجموعة': r.group || '',
    'الحضور': r.attendanceLabel,
    'الدرجة': r.grade ?? '',
    'الدرجة كتابة': r.gradeText || '',
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [{ wch: 8 }, { wch: 14 }, { wch: 32 }, { wch: 12 }, { wch: 10 }, { wch: 8 }, { wch: 36 }];
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };
  XLSX.utils.book_append_sheet(wb, ws, 'الكشف');
  XLSX.writeFile(wb, `${courseTitle || 'كشف'}-النتيجة.xlsx`);
}

/** نموذج كشف جاهز للتحميل */
export function downloadRosterTemplate() {
  const ws = XLSX.utils.json_to_sheet([
    { 'رقم الجلوس': '20260101', 'الاسم': 'اسم الطالب الأول', 'المجموعة': 'أ', 'الدور': 1 },
    { 'رقم الجلوس': '20260102', 'الاسم': 'اسم الطالب الثاني', 'المجموعة': 'أ', 'الدور': 2 },
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'الكشف');
  XLSX.writeFile(wb, 'نموذج-كشف-المادة.xlsx');
}
