import { onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth';
import { doc, getDoc, deleteDoc, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { DEFAULT_STUDENTS } from '../data/defaultStudents';
import { namesMatch, seatKey, taKeyOf } from '../utils/normalize';
import { assistantPasscodeProof, coursePasswordProof } from '../utils/sha256';
import { DEFAULT_MAX_GRADE, findCourse } from '../data/courses';

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

/** يضمن وجود جلسة مجهولة (بدون إيميل). كل زائر بياخد uid. */
export async function ensureSession() {
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function readProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

/** دخول الطالب: الاسم + رقم الجلوس */
export async function loginStudent(name, seatInput) {
  const seatNo = seatKey(name, seatInput);
  if (!name.trim() || !seatNo) throw new AuthError('EMPTY', 'اكتب الاسم ورقم الجلوس.');
  const user = await ensureSession();
  let seat = await getDoc(doc(db, 'seats', seatNo));
  if (!seat.exists() && DEFAULT_STUDENTS.some((d) => d.seatNo === seatNo)) {
    await seedDefaultStudents();
    seat = await getDoc(doc(db, 'seats', seatNo));
  }
  if (!seat.exists()) {
    throw new AuthError(
      'SEAT_NOT_FOUND',
      'رقم الجلوس ده مش موجود في بيانات الطلاب. اتأكد من الرقم، ولو صح كلّم المرشد الأكاديمي.',
    );
  }
  const registered = seat.data().name;
  if (!namesMatch(name, registered)) {
    throw new AuthError('NAME_MISMATCH', 'الاسم لا يطابق الاسم المسجل لرقم الجلوس ده. اكتب اسمك زي ما هو في الكشف (على الأقل الاسم الأول والتاني).');
  }
  const profile = { role: 'student', name: registered, seatNo, createdAt: serverTimestamp() };
  await setDoc(doc(db, 'users', user.uid), profile);
  return { role: 'student', name: registered, seatNo };
}

/**
 * دخول دكتور/معيد: الاسم + المقرر + كلمة السر.
 * الواجهة بتحسب hash لكلمة السر وتبعته، وقواعد Firestore بتقارنه بالـhash المخزن عندها.
 * لو المقرر لسه متسجلش في القاعدة، بيتسجل في نفس العملية بتفاصيله (اسم المقرر والدكتور).
 */
export async function loginStaff(name, courseId, password, staffRole = 'doctor') {
  if (!name.trim() || !courseId || !password.trim()) throw new AuthError('EMPTY', 'اكتب الاسم واختار المقرر واكتب كلمة السر.');
  const course = findCourse(courseId);
  if (!course) throw new AuthError('COURSE_NOT_FOUND', 'اختار مقرر من القائمة.');
  const user = await ensureSession();
  const base = { role: 'staff', name: name.trim(), courseCode: course.id, createdAt: serverTimestamp() };
  try {
    const exists = (await getDoc(doc(db, 'courses', course.id))).exists();
    if (staffRole === 'ta') {
      // المعيد: لازم الدكتور يكون سجّله (الرمز بيتحقق منه في القواعد)
      const taKey = taKeyOf(name);
      if (!exists || !taKey) throw new AuthError('BAD_PASSWORD', 'بيانات المعيد غير صحيحة: الاسم أو الرمز.');
      await setDoc(doc(db, 'users', user.uid), { ...base, staffRole: 'ta', taKey, proof: assistantPasscodeProof(course.id, taKey, password) });
    } else {
      const profile = { ...base, staffRole: 'doctor', proof: coursePasswordProof(course.id, password) };
      if (exists) {
        await setDoc(doc(db, 'users', user.uid), profile);
      } else {
        const batch = writeBatch(db);
        batch.set(doc(db, 'courses', course.id), {
          code: course.id,
          title: course.title,
          doctor: course.doctor,
          maxGrade: DEFAULT_MAX_GRADE,
          ownerUid: user.uid,
          total: 0,
          currentOrder: 0,
          currentLabel: '',
          nextLabel: '',
          status: 'waiting',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'users', user.uid), profile);
        await batch.commit();
      }
    }
  } catch (e) {
    if (e.code === 'permission-denied') {
      throw new AuthError('BAD_PASSWORD', staffRole === 'ta' ? 'بيانات المعيد غير صحيحة: الاسم أو الرمز (اسأل الدكتور).' : 'كلمة السر غير صحيحة لهذا المقرر.');
    }
    throw e;
  }
  return { role: 'staff', staffRole, name: name.trim(), courseCode: course.id };
}

/** تسجيل الخروج: حذف الدور ثم إنهاء الجلسة وبدء جلسة زائر جديدة */
export async function logout() {
  const user = auth.currentUser;
  if (user) {
    try {
      await deleteDoc(doc(db, 'users', user.uid));
    } catch {
      /* الجلسة هتتقفل في كل الأحوال */
    }
  }
  await signOut(auth);
  await signInAnonymously(auth);
}

/** تسجيل الطلبة الافتراضيين في فهرس seats لو مش موجودين (مرة واحدة لكل جلسة) */
export async function seedDefaultStudents() {
  await ensureSession();
  await Promise.all(
    DEFAULT_STUDENTS.map(async (d) => {
      const ref = doc(db, 'seats', d.seatNo);
      if (!(await getDoc(ref)).exists()) await setDoc(ref, { name: d.name, courseCodes: [] });
    }),
  );
}
