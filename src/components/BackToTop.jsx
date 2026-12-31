import { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { scrollToTop } from '../lib/scroll.js';

export default function BackToTop({ visible = true }) {
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.35 });
  const dashOffset = useTransform(progress, [0, 1], [1, 0]);

  useMotionValueEvent(scrollY, 'change', (value) => {
    setShow(value > 760);
  });

  return (
    <AnimatePresence>
      {visible && show && (
        <motion.button
          type="button"
          onClick={() => scrollToTop({ immediate: false, duration: 1.8 })}
          aria-label="Back to top"
          title="Back to top"
          className="group fixed bottom-5 right-4 z-[70] grid h-12 w-12 place-items-center rounded-full border border-gold/25 bg-[#0c0608]/75 text-gold shadow-[0_12px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors hover:border-gold/70 hover:text-gold-light sm:right-6"
          initial={{ opacity: 0, scale: 0.7, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 14 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(212,175,122,0.16)" strokeWidth="1.2" />
            <motion.circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="#d4af7a"
              strokeWidth="1.4"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              style={{ strokeDashoffset: dashOffset }}
            />
          </svg>
          <ArrowUp size={17} strokeWidth={1.7} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
