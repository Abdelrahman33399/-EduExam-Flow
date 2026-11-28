// التفقيط الآلي: تحويل الدرجة الرقمية إلى كتابة بالحروف العربية.
// مثال: 20 => «عشرون درجة فقط لا غير»

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];

function below1000(n) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (h) parts.push(HUNDREDS[h]);
  if (rest) {
    if (rest < 10) parts.push(ONES[rest]);
    else if (rest < 20) parts.push(TEENS[rest - 10]);
    else {
      const o = rest % 10;
      const t = Math.floor(rest / 10);
      parts.push(o ? `${ONES[o]} و${TENS[t]}` : TENS[t]);
    }
  }
  return parts.join(' و');
}

/** عدد صحيح من 0 إلى 999 */
export function integerToArabic(n) {
  if (n === 0) return 'صفر';
  return below1000(n);
}

/**
 * يحوّل الدرجة (تقبل الأنصاف والأرباع حتى رقمين عشريين) إلى نص.
 * يرجع null لو القيمة مش رقم صالح.
 */
export function tafqeet(grade) {
  if (grade === '' || grade === null || grade === undefined) return null;
  const num = Number(grade);
  if (!Number.isFinite(num) || num < 0 || num >= 1000) return null;
  const rounded = Math.round(num * 100) / 100;
  const whole = Math.floor(rounded);
  const fraction = Math.round((rounded - whole) * 100);
  let text = integerToArabic(whole);
  if (fraction === 50) text += ' ونصف';
  else if (fraction === 25) text += ' وربع';
  else if (fraction === 75) text += ' وثلاثة أرباع';
  else if (fraction > 0) text += ` و${integerToArabic(fraction)} من مائة`;
  return `${text} درجة فقط لا غير`;
}
