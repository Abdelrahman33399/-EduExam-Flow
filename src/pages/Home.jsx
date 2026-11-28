import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition, { rise, stagger } from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  { t: 'الطالب يدخل', d: 'بالاسم ورقم الجلوس، بدون حساب أو إيميل. لو الرقم مش في كشف المادة بيظهر له تنبيه يرجع للمرشد الأكاديمي.' },
  { t: 'متابعة اللجنة لحظة بلحظة', d: 'يشوف مين داخل اللجنة دلوقتي، والدور القادم، وشريط التقدم، ودوره هو بالظبط. من غير ما يزاحم قدام المعمل.' },
  { t: 'الدكتور أو المعيد يدير', d: 'يدخل بالاسم واسم المقرر وكلمة السر، يرفع كشف Excel، ويسجل الحضور وينادي الدور ويرصد الدرجات.' },
  { t: 'تفقيط آلي وتصدير', d: 'الدرجة تتحول لحروف عربية تلقائيًا (عشرون درجة فقط لا غير)، والكشف يتصدّر Excel أو PDF.' },
];

export default function Home() {
  const { role } = useAuth();
  return (
    <PageTransition>
      <section className="hero stack">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <span className="badge">كلية التربية النوعية · جامعة عين شمس</span>
          <h1 style={{ marginTop: 12 }}>نظام إدارة لجان الامتحانات العملية والتفقيط الآلي</h1>
          <p className="hero__lead">
            بدل تصوير الكشوف ونشرها على جروبات الواتساب، كل طالب يعرف دوره في اللجنة لحظة بلحظة، والدكتور والمعيد يرصدوا الدرجات ويفقّطوها في مكان واحد.
          </p>
          {!role && (
            <div className="row">
              <Link className="btn" to="/login?as=student">دخول كطالب</Link>
              <Link className="btn btn--outline" to="/login?as=staff">دخول كمعيد/دكتور</Link>
            </div>
          )}
          {role === 'student' && <Link className="btn" to="/student">افتح متابعة اللجنة</Link>}
          {role === 'staff' && <Link className="btn" to="/staff">افتح لوحة إدارة المقرر</Link>}
        </motion.div>
      </section>

      <motion.section className="grid grid--2" style={{ marginTop: 24 }} variants={stagger} initial="hidden" animate="show" aria-label="طريقة عمل النظام">
        {STEPS.map((s, i) => (
          <motion.article key={s.t} className="card step" variants={rise} whileHover={{ y: -3 }}>
            <div className="step__num">{i + 1}</div>
            <h3>{s.t}</h3>
            <p className="muted" style={{ margin: 0 }}>{s.d}</p>
          </motion.article>
        ))}
      </motion.section>
    </PageTransition>
  );
}
