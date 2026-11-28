import {
  collection, doc, onSnapshot, updateDoc, deleteDoc, writeBatch, arrayUnion, arrayRemove, getDoc, setDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { tafqeet } from '../utils/tafqeet';
import { taKeyOf, toLatinDigits } from '../utils/normalize';
import { assistantPasscodeProof } from '../utils/sha256';

const BATCH_LIMIT = 200; // كل طالب = 3 عمليات كتابة، والحد الأقصى 500 للدفعة

export function watchCourse(code, onData, onError) {
  return onSnapshot(doc(db, 'courses', code), (s) => onData(s.exists() ? { id: s.id, ...s.data() } : null), onError);
}

export function watchRoster(code, onData, onError) {
  return onSnapshot(
    collection(db, 'courses', code, 'students'),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.order - b.order)),
    onError,
  );
}

export function watchGrades(code, onData, onError) {
  return onSnapshot(
    collection(db, 'courses', code, 'grades'),
    (snap) => {
      const map = {};
      snap.docs.forEach((d) => { map[d.id] = d.data(); });
      onData(map);
    },
    onError,
  );
}

export function watchMyEntry(code, seatNo, onData, onError) {
  return onSnapshot(doc(db, 'courses', code, 'students', seatNo), (s) => onData(s.exists() ? s.data() : null), onError);
}

export async function readMySeat(seatNo) {
  const snap = await getDoc(doc(db, 'seats', seatNo));
  return snap.exists() ? snap.data() : null;
}

/** حالة اللجنة المعروضة للطلاب (الحالي/القادم/التقدم) من الترتيب */
export function committeeState(roster, currentOrder) {
  const total = roster.length;
  const current = roster.find((s) => s.order === currentOrder);
  const next = roster.find((s) => s.order > currentOrder);
  const label = (s) => (s ? `${s.name}${s.group ? ` · مجموعة ${s.group}` : ''}` : '');
  return {
    total,
    currentOrder: current ? currentOrder : 0,
    currentLabel: label(current),
    nextLabel: label(next),
    status: !current ? 'waiting' : next ? 'live' : 'last',
  };
}

export function updateCourse(code, data) {
  return updateDoc(doc(db, 'courses', code), { ...data, updatedAt: serverTimestamp() });
}

// كل عملية كتابة واحدة بتتعد من الـ500 في الدفعة. بنقسم على دفعات 400 عشان نبقى بعيد عن الحد
// (كشف 514 طالب بيتقسم لأكتر من دفعة تلقائيًا).
const OPS_PER_BATCH = 400;
async function commitOps(ops) {
  for (let i = 0; i < ops.length; i += OPS_PER_BATCH) {
    const batch = writeBatch(db);
    ops.slice(i, i + OPS_PER_BATCH).forEach((op) => op(batch));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
}

/** عمليات حذف طالب من المقرر: وثيقته + درجته + شيل المقرر من فهرس رقم الجلوس */
function removalOps(code, students) {
  const ops = [];
  students.forEach((s) => {
    ops.push((b) => b.delete(doc(db, 'courses', code, 'students', s.seatNo)));
    ops.push((b) => b.delete(doc(db, 'courses', code, 'grades', s.seatNo)));
    ops.push((b) => b.update(doc(db, 'seats', s.seatNo), { courseCodes: arrayRemove(code) }));
  });
  return ops;
}

/** رفع الكشف (استبدال): يستبدل طلاب المقرر ويحدّث فهرس أرقام الجلوس. اللي اتشال بتتحذف درجته وحضوره */
export async function saveRoster(code, students, existing = []) {
  const keep = new Set(students.map((s) => s.seatNo));
  const ops = [];
  students.forEach((s) => {
    ops.push((b) => b.set(doc(db, 'courses', code, 'students', s.seatNo), {
      seatNo: s.seatNo, name: s.name, group: s.group, order: s.order, attendance: 'pending', called: false,
    }));
    ops.push((b) => b.set(doc(db, 'seats', s.seatNo), { name: s.name, courseCodes: arrayUnion(code) }, { merge: true }));
  });
  removalOps(code, existing.filter((s) => !keep.has(s.seatNo))).forEach((op) => ops.push(op));
  await commitOps(ops);
  await updateCourse(code, { ...committeeState(students, 0) });
}

/** رفع الكشف (إضافة): يضيف الطلاب الجدد بعد الموجودين. اللي رقمه موجود بالفعل بيتساب زي ما هو */
export async function appendRoster(course, students, existing = []) {
  const have = new Set(existing.map((s) => s.seatNo));
  const fresh = students.filter((s) => !have.has(s.seatNo)).sort((a, b) => a.order - b.order);
  let order = existing.reduce((m, r) => Math.max(m, r.order), 0);
  const added = fresh.map((s) => { order += 1; return { ...s, order }; });
  const ops = [];
  added.forEach((s) => {
    ops.push((b) => b.set(doc(db, 'courses', course.code, 'students', s.seatNo), {
      seatNo: s.seatNo, name: s.name, group: s.group || '', order: s.order, attendance: 'pending', called: false,
    }));
    ops.push((b) => b.set(doc(db, 'seats', s.seatNo), { name: s.name, courseCodes: arrayUnion(course.code) }, { merge: true }));
  });
  await commitOps(ops);
  if (added.length) await updateCourse(course.code, { ...committeeState([...existing, ...added], course.currentOrder || 0) });
  return { added: added.length, skipped: students.length - added.length };
}

/**
 * حذف طلبة من المقرر (واحد أو الكل): بيحذف الطالب ودرجته وحضوره ويشيل المقرر من فهرس رقم الجلوس،
 * وبعدين يعيد ترقيم الباقيين 1..n ويظبط حالة اللجنة. مسموح للدكتور والمعيد بس (القواعد).
 */
export async function removeStudents(course, roster, toRemove) {
  const gone = new Set(toRemove.map((s) => s.seatNo));
  const remaining = roster.filter((s) => !gone.has(s.seatNo)).sort((a, b) => a.order - b.order);
  const currentStudent = roster.find((s) => s.order === course.currentOrder);
  const ops = removalOps(course.code, roster.filter((s) => gone.has(s.seatNo)));
  const renumbered = remaining.map((s, i) => ({ ...s, order: i + 1 }));
  remaining.forEach((s, i) => {
    if (s.order !== i + 1) ops.push((b) => b.update(doc(db, 'courses', course.code, 'students', s.seatNo), { order: i + 1 }));
  });
  await commitOps(ops);
  const idx = currentStudent ? remaining.findIndex((s) => s.seatNo === currentStudent.seatNo) : -1;
  await updateCourse(course.code, { ...committeeState(renumbered, idx >= 0 ? idx + 1 : 0) });
  return toRemove.length;
}

export function setAttendance(code, seatNo, attendance) {
  return updateDoc(doc(db, 'courses', code, 'students', seatNo), { attendance });
}

/** نداء طالب: يصبح هو الدور الحالي */
export async function callStudent(code, roster, order) {
  const state = committeeState(roster, order);
  const target = roster.find((s) => s.order === order);
  if (target) await updateDoc(doc(db, 'courses', code, 'students', target.seatNo), { called: true });
  await updateCourse(code, state);
}

/**
 * رصد الدرجة (بتتكتب باليد وتتحفظ عند الضغط على حفظ). الصفر مسموح، مفيش حد أدنى.
 * لو الطالب كان متسجل غائب، رصد درجة ليه بيحوله حاضر.
 */
export async function saveGrade(code, seatNo, raw, maxGrade, wasAbsent = false) {
  const text = toLatinDigits(String(raw)).replace(/[٬,]/g, '.').replace('٫', '.').trim();
  if (text === '' || !/^\d+(\.\d{1,2})?$/.test(text)) throw new Error('اكتب الدرجة كرقم (مثال: 17 أو 17.5).');
  const value = Number(text);
  if (value > maxGrade) throw new Error(`الدرجة أكبر من العظمى (${maxGrade}).`);
  const batch = writeBatch(db);
  batch.set(doc(db, 'courses', code, 'grades', seatNo), { grade: value, gradeText: tafqeet(value), absent: false, updatedAt: serverTimestamp() });
  if (wasAbsent) batch.update(doc(db, 'courses', code, 'students', seatNo), { attendance: 'present' });
  await batch.commit();
}

export async function listCoursesOfSeat(seatNo) {
  const seat = await readMySeat(seatNo);
  return seat?.courseCodes || [];
}

/** إضافة طلبة لمقرر من غير مسح الكشف الحالي (بيكملوا الترتيب) */
export async function addStudents(code, roster, newStudents) {
  const have = new Set(roster.map((r) => r.seatNo));
  const fresh = newStudents.filter((n) => !have.has(n.seatNo));
  if (!fresh.length) return 0;
  let order = roster.reduce((m, r) => Math.max(m, r.order), 0);
  const batch = writeBatch(db);
  fresh.forEach((n) => {
    order += 1;
    batch.set(doc(db, 'courses', code, 'students', n.seatNo), { seatNo: n.seatNo, name: n.name, group: '', order, attendance: 'pending', called: false });
    batch.set(doc(db, 'seats', n.seatNo), { name: n.name, courseCodes: arrayUnion(code) }, { merge: true });
  });
  await batch.commit();
  await updateCourse(code, { total: roster.length + fresh.length });
  return fresh.length;
}

/** أسماء المقررات (للطالب): بيشوف اسم المقرر بس، مش المعرّف */
export async function readCourseTitles(ids) {
  const out = {};
  await Promise.all(ids.map(async (id) => {
    try { const s = await getDoc(doc(db, 'courses', id)); if (s.exists()) out[id] = s.data().title; } catch { /* مقرر مش متاح */ }
  }));
  return out;
}

/** تسجيل غياب الطالب: بيتحط غائب في الحضور وبيتمسح أي درجة */
export async function markAbsentWithGrade(code, seatNo) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'courses', code, 'students', seatNo), { attendance: 'absent' });
  batch.set(doc(db, 'courses', code, 'grades', seatNo), { grade: null, gradeText: 'غائب', absent: true, updatedAt: serverTimestamp() });
  await batch.commit();
}

// ---------- المعيدين (الدكتور بس) ----------
export function watchAssistants(code, onData, onError) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'courses', code, 'assistants'),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, name: d.data().name }))),
    onError,
  );
}

/** إضافة معيد أو تغيير رمزه. الرمز بيتخزن hash بس، ومبيتعرضش تاني */
export async function saveAssistant(code, name, passcode) {
  const clean = name.replace(/\s+/g, ' ').trim();
  const key = taKeyOf(clean);
  if (clean.split(' ').length < 2 || !key) throw new Error('اكتب اسم المعيد (الاسم الأول والتاني على الأقل).');
  if (String(passcode).replace(/[\s-]/g, '').length < 8) throw new Error('الرمز لازم يكون 8 رموز على الأقل.');
  await setDoc(doc(db, 'courses', code, 'assistants', key), {
    name: clean,
    passHash: assistantPasscodeProof(code, key, passcode),
    createdAt: serverTimestamp(),
  });
}

export function removeAssistant(code, key) {
  return deleteDoc(doc(db, 'courses', code, 'assistants', key));
}