import { useCallback, useState } from 'react';
import PageTransition from '../components/PageTransition';
import Alert from '../components/Alert';
import Toast from '../components/Toast';
import RosterTab from '../components/staff/RosterTab';
import AttendanceTab from '../components/staff/AttendanceTab';
import GradesTab from '../components/staff/GradesTab';
import ExportTab from '../components/staff/ExportTab';
import AssistantsTab from '../components/staff/AssistantsTab';
import { useAuth } from '../context/AuthContext';
import { useStaffCourse } from '../hooks/useCourseData';

const TABS = [
  ['roster', 'الكشف'],
  ['attendance', 'الحضور والنداء'],
  ['grades', 'رصد الدرجات'],
  ['export', 'التصدير'],
  ['assistants', 'المعيدين', 'doctor'],
];

export default function StaffDashboard() {
  const { profile } = useAuth();
  const { course, roster, grades, error } = useStaffCourse(profile.courseCode);
  const [tab, setTab] = useState('attendance');
  const [toast, setToast] = useState('');
  const clear = useCallback(() => setToast(''), []);

  return (
    <PageTransition>
      <div className="stack">
        <div>
          <h1>لوحة إدارة المقرر</h1>
          <p className="muted">
            {course ? course.title : 'جاري التحميل…'}{course?.doctor ? ` · ${course.doctor}` : ''} · {profile.name} ({profile.staffRole === 'ta' ? 'معيد' : 'دكتور'})
          </p>
        </div>
        {error && <Alert title="تعذر تحميل بيانات المقرر">تأكد من الاتصال بالإنترنت ثم حدّث الصفحة.</Alert>}
        {course === null && <Alert title="المقرر غير موجود">المقرر ده مش موجود. اخرج وسجل دخول تاني.</Alert>}
        {course && (
          <>
            <div className="tabs" role="tablist" aria-label="أقسام اللوحة">
              {TABS.filter(([, , only]) => !only || only === profile.staffRole).map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}
            </div>
            {tab === 'roster' && <RosterTab course={course} roster={roster} notify={setToast} />}
            {tab === 'attendance' && <AttendanceTab course={course} roster={roster} notify={setToast} />}
            {tab === 'grades' && <GradesTab course={course} roster={roster} grades={grades} notify={setToast} />}
            {tab === 'assistants' && profile.staffRole === 'doctor' && <AssistantsTab course={course} notify={setToast} />}
            {tab === 'export' && <ExportTab course={course} roster={roster} grades={grades} />}
          </>
        )}
      </div>
      <Toast message={toast} onDone={clear} />
    </PageTransition>
  );
}