import { AnimatePresence } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Alert from './components/Alert';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import StaffDashboard from './pages/StaffDashboard';
import NotFound from './pages/NotFound';

export default function App() {
  const location = useLocation();
  const { status } = useAuth();

  return (
    <>
      <Header />
      {status === 'error' && (
        <div className="container" style={{ paddingTop: 16 }}>
          <Alert title="تعذر الاتصال بالخادم">تأكد من الإنترنت وحدّث الصفحة وحاول مرة أخرى.</Alert>
        </div>
      )}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/staff" element={<ProtectedRoute role="staff"><StaffDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      <footer className="footer container">EduExam Flow · كلية التربية النوعية، جامعة عين شمس</footer>
    </>
  );
}