import { useEffect, useState } from 'react';
import { watchCourse, watchGrades, watchRoster } from '../services/courseService';

/** بيانات مقرر الدكتور/المعيد لحظيًا: المقرر + الكشف + الدرجات */
export function useStaffCourse(code) {
  const [course, setCourse] = useState(undefined);
  const [roster, setRoster] = useState([]);
  const [grades, setGrades] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!code) return undefined;
    const subs = [
      watchCourse(code, setCourse, setError),
      watchRoster(code, setRoster, setError),
      watchGrades(code, setGrades, setError),
    ];
    return () => subs.forEach((u) => u());
  }, [code]);

  return { course, roster, grades, error };
}
