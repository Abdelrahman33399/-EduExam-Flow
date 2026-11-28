import { useState } from 'react';

/**
 * يحوّل رابط Google Drive (مشاركة) لرابط صورة مباشر. أي رابط تاني بيتستخدم زي ما هو.
 * ملحوظة: لازم الصورة في Drive تكون مشاركة «أي شخص معه الرابط».
 */
export function photoSrc(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  const m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || u.match(/[?&]id=([\w-]+)/);
  if (u.includes('drive.google.com') && m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w600`;
  return u;
}

/** دايرة الصورة: لو الصورة مفيش أو ماتحملتش بيظهر أول حرف من الاسم */
export default function Avatar({ name, photo, large = false }) {
  const [failed, setFailed] = useState(false);
  const src = photoSrc(photo);
  const initial = String(name || '').replace(/^د\.?\s*/, '').trim().charAt(0) || '؟';
  return (
    <span className={`avatar${large ? ' avatar--lg' : ''}`} aria-hidden={!src || failed ? undefined : 'true'}>
      {src && !failed ? <img src={src} alt={name} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : initial}
    </span>
  );
}
