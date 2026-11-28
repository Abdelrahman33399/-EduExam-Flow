import PageTransition from '../components/PageTransition';
import Avatar from '../components/Avatar';
import { COURSE_INFO, SUPERVISOR_INFO, TEAM } from '../data/team';

const INFO = [
  ['الجامعة', COURSE_INFO.university],
  ['الكلية', COURSE_INFO.faculty],
  ['القسم', COURSE_INFO.department],
  ['المستوى', COURSE_INFO.level],
  ['العام الدراسي', COURSE_INFO.year],
  ['المقرر', COURSE_INFO.course],
];

export default function About() {
  return (
    <PageTransition>
      <div className="stack about">
        <div style={{ textAlign: 'center' }}>
          <h1>عن النظام والفريق</h1>
          <p className="muted">منصة ويب لتنظيم لجان الامتحانات العملية وتفقيط الدرجات آليًا.</p>
        </div>

        <section className="card info-card" aria-label="بيانات المشروع">
          <h2>بيانات المشروع</h2>
          <div className="info-grid">
            {INFO.map(([label, value, wide]) => (
              <div className={`info-item${wide ? ' info-item--wide' : ''}`} key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="فريق العمل">
          <h2 style={{ textAlign: 'center', marginBottom: 14 }}>فريق العمل</h2>
          <div className="team-grid">
            {TEAM.map((m) => (
              <article className="card member" key={m.name}>
                <Avatar name={m.name} photo={m.photo} />
                <div className="member__text">
                  <span className="member__name">{m.name}</span>
                  <span className="member__role">{m.role}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card info-card" aria-label="الإشراف">
          <h2>الإشراف</h2>
          <div className="stack" style={{ justifyItems: 'center', gap: 8 }}>
            <Avatar name={SUPERVISOR_INFO.name} photo={SUPERVISOR_INFO.photo} large />
            <div>
              <strong style={{ display: 'block' }}>{SUPERVISOR_INFO.name}</strong>
              <span className="muted">{SUPERVISOR_INFO.role}</span>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}