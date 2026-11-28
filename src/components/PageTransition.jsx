import { motion } from 'framer-motion';

/** انتقال خفيف بين الصفحات: ظهور + حركة بسيطة لأعلى (بدون مبالغة) */
export default function PageTransition({ children }) {
  return (
    <motion.main className="container page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
      {children}
    </motion.main>
  );
}

/** قائمة عناصر بتظهر بالتتابع */
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.25 } } };
