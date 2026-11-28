// الاستخدام: node scripts/hash-password.mjs course-01 ABCD-EFGH-JKMN
import { createHash } from 'node:crypto';

const [courseId, ...rest] = process.argv.slice(2);
if (!courseId || !rest.length) {
  console.error('الاستخدام: node scripts/hash-password.mjs <معرّف المقرر> <كلمة السر>');
  process.exit(1);
}
const normalized = rest.join('').replace(/[\s-]/g, '').toUpperCase();
console.log(createHash('sha256').update(`eduexam:${courseId}:${normalized}`).digest('hex'));
