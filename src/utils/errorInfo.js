/**
 * يحوّل أخطاء Firebase لرسالة واضحة + رمز الخطأ (سطر صغير يساعد في معرفة السبب بالظبط).
 * الرمز كمان بيتطبع في كونسول المتصفح (F12) مع تفاصيل الخطأ كاملة.
 */
const MAP = {
  'auth/operation-not-allowed': 'خدمة الدخول غير مفعّلة في المشروع.',
  'auth/admin-restricted-operation': 'خدمة الدخول غير مفعّلة في المشروع.',
  'auth/configuration-not-found': 'خدمة المصادقة لم تُفعّل بعد في المشروع.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'مفتاح الربط (apiKey) غير صالح.',
  'auth/invalid-api-key': 'مفتاح الربط (apiKey) غير صالح.',
  'auth/requests-from-referer-are-blocked': 'مفتاح الربط مقيّد ولا يسمح بهذا النطاق.',
  'auth/network-request-failed': 'تعذر الاتصال بخدمة الدخول. تأكد من الإنترنت أو من حاجب الإعلانات.',
  'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.',
  'auth/app-not-authorized': 'التطبيق غير مصرّح له بهذا المشروع.',
  'auth/unauthorized-domain': 'نطاق الموقع غير مصرّح به.',
  unavailable: 'تعذر الوصول إلى قاعدة البيانات. قد تكون غير منشأة، أو الاتصال محجوب.',
  'failed-precondition': 'قاعدة البيانات غير جاهزة بعد.',
  'permission-denied': 'قواعد قاعدة البيانات رفضت العملية.',
  'not-found': 'قاعدة البيانات غير موجودة في المشروع.',
  'deadline-exceeded': 'انتهت مهلة الاتصال بقاعدة البيانات.',
  'resource-exhausted': 'تم تجاوز حد الاستخدام المسموح.',
};

export function describeError(e) {
  const code = String(e?.code || '').replace(/^firestore\//, '');
  const keyed = Object.keys(MAP).find((k) => code === k || (k.endsWith('-are-blocked') && code.startsWith('auth/requests-from-referer')));
  return {
    code: code || 'unknown',
    text: (keyed && MAP[keyed]) || 'حدث خطأ غير متوقع. حاول مرة أخرى.',
  };
}

