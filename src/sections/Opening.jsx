import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Heart, Volume2 } from 'lucide-react';
import personalData from '../data/personalData.js';
import GoldenDust from '../components/ui/GoldenDust.jsx';

const { intro } = personalData;

function TypeLine({ text, count, className = '', gradient = false }) {
  const visible = text.slice(0, count);
  const isTyping = count > 0 && count < text.length;
  return (
    <p className={className} aria-label={text}>
      <span aria-hidden="true" className={gradient ? 'gold-text' : undefined}>
        {visible.split('').map((char, index) => (
          <span key={index} className="opening-char">
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
        {isTyping && <span className="opening-caret" aria-hidden="true" />}
      </span>
    </p>
  );
}

export default function Opening({ onBegin }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState('loading');
  const [progress, setProgress] = useState(0);
  const [count1, setCount1] = useState(0);
  const [count2, setCount2] = useState(0);
  const [showButton, setShowButton] = useState(false);
  const timersRef = useRef([]);
  const rafRef = useRef(0);
  const skippedRef = useRef(false);

  /* Subtle loading percentage while fonts, hero image and particles settle. */
  useEffect(() => {
    const duration = reduce ? 300 : 1900;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 2);
      setProgress(Math.round(eased * 100));
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        if (!skippedRef.current) setPhase('typing');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reduce]);

  /* Letter-by-letter reveal of both lines, then the button. */
  useEffect(() => {
    if (phase !== 'typing') return undefined;
    const line1 = intro.lineOne;
    const line2 = intro.lineTwo;
    const timers = [];
    timersRef.current = timers;

    if (reduce) {
      setCount1(line1.length);
      setCount2(line2.length);
      timers.push(window.setTimeout(() => setShowButton(true), 220));
    } else {
      let t = 320;
      for (let i = 1; i <= line1.length; i++) {
        const n = i;
        timers.push(window.setTimeout(() => setCount1(n), t));
        t += 34;
      }
      t += 420;
      for (let i = 1; i <= line2.length; i++) {
        const n = i;
        timers.push(window.setTimeout(() => setCount2(n), t));
        t += n > 10 ? 62 : 48;
      }
      t += 460;
      timers.push(window.setTimeout(() => setShowButton(true), t));
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (timersRef.current === timers) timersRef.current = [];
    };
  }, [phase, reduce]);

  const skipTyping = useCallback(() => {
    skippedRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setProgress(100);
    setPhase('done');
    setCount1(intro.lineOne.length);
    setCount2(intro.lineTwo.length);
    setShowButton(true);
  }, []);

  const loading = phase === 'loading';

  return (
    <motion.div
      className="opening-screen fixed inset-0 z-[300] flex h-[100svh] min-h-[560px] flex-col overflow-hidden bg-[#050304] text-ivory"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: reduce ? 0.25 : 1.05, delay: reduce ? 0 : 0.2, ease: [0.65, 0, 0.35, 1] },
      }}
      role="dialog"
      aria-modal="true"
      aria-label="A Little Universe Called You — birthday surprise opening"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="opening-glow opening-glow--one" />
        <div className="opening-glow opening-glow--two" />
        <div className="opening-vignette" />
      </div>
      <GoldenDust count={46} palette="gold" opacity={0.9} interactive className="z-[1]" />

      {/* top bar */}
      <motion.header
        className="relative z-10 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-9"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.2 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-gold/40 font-serif text-[0.72rem] italic text-gold">
            A
          </span>
          <span className="hidden text-[0.56rem] font-semibold uppercase tracking-[0.34em] text-ivory/45 sm:inline">
            A little universe called you
          </span>
        </div>
        <span className="font-serif text-[0.95rem] italic text-gold-light/75">
          for {personalData.name} ♡
        </span>
      </motion.header>

      {/* center piece */}
      <motion.main
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-5 py-4 text-center"
        exit={{ opacity: 0, scale: reduce ? 1 : 1.045, filter: reduce ? 'blur(0px)' : 'blur(9px)', transition: { duration: 0.55, ease: 'easeIn' } }}
      >
        <motion.div
          className="relative mb-7 grid h-[6.5rem] w-[6.5rem] place-items-center sm:mb-9 sm:h-[7.5rem] sm:w-[7.5rem]"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="opening-ring" aria-hidden="true" />
          <span className="opening-ring opening-ring--delay" aria-hidden="true" />
          <span className="opening-halo" aria-hidden="true" />
          <motion.svg
            viewBox="0 0 100 100"
            className={`relative h-[4.4rem] w-[4.4rem] sm:h-[5.2rem] sm:w-[5.2rem] ${loading ? 'opacity-70' : ''}`}
            animate={reduce ? {} : { scale: [1, 1.09, 1, 1.075, 1] }}
            transition={{ duration: 1.75, repeat: Infinity, ease: 'easeInOut', times: [0, 0.14, 0.3, 0.44, 1] }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="opening-heart-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff4e8" />
                <stop offset="0.45" stopColor="#d4af7a" />
                <stop offset="1" stopColor="#c26476" />
              </linearGradient>
              <radialGradient id="opening-heart-fill" cx="50%" cy="38%" r="70%">
                <stop offset="0" stopColor="#9a2639" stopOpacity="0.72" />
                <stop offset="0.6" stopColor="#4d0d1a" stopOpacity="0.55" />
                <stop offset="1" stopColor="#1a0509" stopOpacity="0.35" />
              </radialGradient>
              <filter id="opening-heart-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M50 86 C22 64 8 48 8 32 C8 19 18 10 30 10 C39 10 46 15 50 23 C54 15 61 10 70 10 C82 10 92 19 92 32 C92 48 78 64 50 86 Z"
              fill="url(#opening-heart-fill)"
              stroke="url(#opening-heart-stroke)"
              strokeWidth="1.8"
              filter="url(#opening-heart-glow)"
            />
            <path
              d="M50 76 C29 59 16 46 16 33 C16 23 23 17 31 17 C38 17 45 21 50 29 C55 21 62 17 69 17 C77 17 84 23 84 33 C84 46 71 59 50 76 Z"
              fill="none"
              stroke="#fff4e8"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
          </motion.svg>
        </motion.div>

        <motion.p
          className="eyebrow eyebrow--center mb-5 !text-[0.58rem] !tracking-[0.36em] text-gold/85 sm:!text-[0.62rem]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.9 }}
        >
          {intro.kicker}
        </motion.p>

        <div className="flex w-full max-w-[58rem] flex-col items-center">
          <TypeLine
            text={intro.lineOne}
            count={count1}
            className="min-h-[1.35em] font-serif text-[clamp(1.45rem,4.9vw,3.05rem)] font-light leading-[1.25] tracking-[-0.01em] text-ivory/78 sm:leading-[1.2]"
          />
          <TypeLine
            text={intro.lineTwo}
            count={count2}
            gradient
            className="mt-2 min-h-[1.3em] font-serif text-[clamp(1.95rem,6.6vw,4.2rem)] font-medium italic leading-[1.16] tracking-[-0.02em] sm:mt-3"
          />
        </div>

        <div className="mt-8 flex min-h-[5.5rem] flex-col items-center justify-start sm:mt-10">
          {showButton ? (
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="opening-btn-glow" aria-hidden="true" />
              <button
                type="button"
                onClick={onBegin}
                aria-label="Open Your Surprise ♡"
                className="btn btn-gold opening-btn relative !min-h-[3.55rem] !px-7 !text-[0.7rem] sm:!px-9 sm:!text-[0.76rem]"
              >
                <span>Open Your Surprise</span>
                <Heart size={15} fill="currentColor" strokeWidth={1.5} className="opening-btn-heart" />
              </button>
              <p className="mt-3.5 text-[0.62rem] font-medium uppercase tracking-[0.26em] text-ivory/38">
                A little birthday world awaits
              </p>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="flex items-center gap-3" role="status" aria-live="polite">
                <span className="relative h-[2px] w-28 overflow-hidden rounded-full bg-white/10 sm:w-36">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-burgundy via-gold to-gold-light transition-[width] duration-150 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </span>
                <span className="w-[6.5rem] text-left text-[0.58rem] font-medium uppercase tracking-[0.22em] text-ivory/42 tabular-nums">
                  {showButton ? 'Ready' : `${String(progress).padStart(3, '0')}%`}
                </span>
              </div>
              <span className="text-[0.56rem] uppercase tracking-[0.26em] text-ivory/25">
                {intro.loadingLabel}
              </span>
            </div>
          )}
        </div>
      </motion.main>

      {/* footer */}
      <motion.footer
        className="relative z-10 flex items-center justify-between px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-9"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        <span className="flex items-center gap-2 text-[0.55rem] uppercase tracking-[0.24em] text-ivory/32">
          {personalData.musicEnabled && (
            <>
              <Volume2 size={12} strokeWidth={1.6} />
              <span className="hidden sm:inline">Sound on is lovelier</span>
              <span className="sm:hidden">Sound on ♡</span>
            </>
          )}
        </span>
        {!showButton && (
          <button
            type="button"
            onClick={skipTyping}
            className="group inline-flex items-center gap-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-ivory/45 transition-colors hover:text-gold-light"
          >
            {intro.skipLabel}
            <ArrowRight size={12} strokeWidth={1.7} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
      </motion.footer>
    </motion.div>
  );
}
