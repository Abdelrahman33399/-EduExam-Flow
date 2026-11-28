const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** يحوّل الأرقام العربية/الفارسية لأرقام إنجليزية */
export function toLatinDigits(value) {
  return String(value ?? '').replace(/[٠-٩۰-۹]/g, (d) => {
    const a = ARABIC_DIGITS.indexOf(d);
    return String(a >= 0 ? a : PERSIAN_DIGITS.indexOf(d));
  });
}

/** رقم الجلوس: أرقام/حروف إنجليزية فقط بدون مسافات */
export function normalizeSeat(value) {
  return toLatinDigits(value).replace(/\s+/g, '').toUpperCase();
}

/** كود المقرر: بدون مسافات وبحروف كبيرة */
export function normalizeCourseCode(value) {
  return toLatinDigits(value).replace(/[\s/]+/g, '').toUpperCase();
}

/** توحيد الاسم العربي للمقارنة (همزات، تاء مربوطة، ياء، تشكيل) */
export function normalizeName(value) {
  return String(value ?? '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/عبد\s+/g, 'عبد')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** هل الاسم المكتوب يطابق الاسم في الكشف؟ (كل كلمات المكتوب موجودة في الاسم المسجل) */
export function namesMatch(typed, registered) {
  const a = normalizeName(typed).split(' ').filter(Boolean);
  const b = normalizeName(registered).split(' ').filter(Boolean);
  if (a.length < 2) return false;
  return a.every((w) => b.includes(w));
}

export const EXEMPT_WORD = 'مقاصة';

/**
 * معرّف الطالب في الفهرس: رقم الجلوس نفسه، أو لو الطالب معفي (مقاصة)
 * بيبقى «مقاصة_» + اسمه الموحد، عشان أكتر من طالب معفي ميتعارضوش.
 */
export function seatKey(name, seatInput) {
  const seat = normalizeSeat(seatInput);
  if (normalizeName(seat) === normalizeName(EXEMPT_WORD)) {
    return `${EXEMPT_WORD}_${normalizeName(name).replace(/ /g, '_')}`;
  }
  return seat;
}

/** اللي بيتعرض للمستخدم بدل المعرّف */
export const displaySeat = (key) => (String(key).startsWith(`${EXEMPT_WORD}_`) ? EXEMPT_WORD : key);

/** معرّف المعيد جوه المقرر: الاسم الموحد بدون رموز، بفواصل _ */
export function taKeyOf(name) {
  return normalizeName(name).replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '');
}
