import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import personalData from '../data/personalData.js';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { heartsSection, messages } = personalData;
const GOAL = 1000;
const HEARTS_PER_TAP = 4;
const MAX_BURSTS = 14;
const VARIANTS = [
  { fill: '#f5c6d0', glow: 'rgba(245,198,208,0.85)' },
  { fill: '#f1d6ab', glow: 'rgba(212,175,122,0.85)' },
  { fill: '#e88ba0', glow: 'rgba(232,139,160,0.85)' },
  { fill: '#fff4e8', glow: 'rgba(255,244,232,0.85)' },
];

function HeartShape({ size, variant }) {
  const v = VARIANTS[variant % VARIANTS.length];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      style={{ filter: `drop-shadow(0 0 10px ${v.glow}) drop-shadow(0 0 22px ${v.glow})` }}
      aria-hidden="true"
    >
      <path
        d="M16 28C7 21 2 15.5 2 9.8 2 5.6 5.2 2.5 9 2.5c2.8 0 5.3 1.5 7 4 1.7-2.5 4.2-4 7-4 3.8 0 7 3.1 7 7.3C30 15.5 25 21 16 28Z"
        fill={v.fill}
      />
      <path
        d="M9.5 6.2C7.6 7 6.2 8.7 6 10.8"
        fill="none"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Burst({ burst, reduce }) {
  const hearts = burst.hearts;
  return (
    <div
      className="pointer-events-none absolute z-10"
      style={{ left: burst.x, top: burst.y }}
      aria-hidden="true"
    >
      {hearts.map((heart, index) => (
        <motion.span
          key={heart.id}
          className="absolute block"
          style={{ left: -heart.size / 2, top: -heart.size / 2 }}
          initial={{ opacity: 0, scale: 0.2, x: 0, y: 0, rotate: heart.rotate * 0.4 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.25, 1, 0.92, 0.7],
            x: reduce ? heart.dx * 0.35 : heart.dx,
            y: reduce ? -42 - index * 8 : -heart.rise,
            rotate: reduce ? 0 : heart.rotate,
          }}
          transition={{
            duration: reduce ? 1.2 : heart.dur,
            delay: heart.delay,
            times: [0, 0.16, 0.68, 1],
            ease: [0.22, 0.61, 0.36, 1],
          }}
        >
          <HeartShape size={heart.size} variant={heart.variant} />
        </motion.span>
      ))}

      {burst.message && (
        <motion.span
          className="absolute left-0 top-0 block w-[14rem] -translate-x-1/2 -translate-y-[130%] text-center font-serif text-[1.08rem] font-medium italic leading-snug text-ivory sm:text-[1.18rem]"
          style={{ textShadow: '0 2px 18px rgba(0,0,0,0.85), 0 0 22px rgba(212,175,122,0.55)' }}
          initial={{ opacity: 0, y: 10, scale: 0.92 }}
          animate={{ opacity: [0, 1, 1, 0], y: reduce ? -30 : -64, scale: 1 }}
          transition={{ duration: reduce ? 1.5 : 2.2, times: [0, 0.14, 0.68, 1], ease: 'easeOut' }}
        >
          <span className="text-gold-light">“</span>
          {burst.message}
          <span className="text-gold-light">”</span>
        </motion.span>
      )}
    </div>
  );
}

export default function ThousandHearts() {
  const reduce = useReducedMotion();
  const stageRef = useRef(null);
  const idRef = useRef(0);
  const messageIndexRef = useRef(0);
  const [bursts, setBursts] = useState([]);
  const [total, setTotal] = useState(0);
  const timersRef = useRef(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const releaseAt = useCallback(
    (clientX, clientY, isKeyboard = false) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const marginX = Math.min(96, rect.width * 0.24);
      let x = typeof clientX === 'number' ? clientX - rect.left : rect.width / 2;
      let y = typeof clientY === 'number' ? clientY - rect.top : rect.height / 2;
      if (isKeyboard) {
        x = rect.width * (0.3 + Math.random() * 0.4);
        y = rect.height * (0.42 + Math.random() * 0.22);
      }
      x = Math.min(rect.width - marginX, Math.max(marginX, x));
      y = Math.min(rect.height - 30, Math.max(rect.height * 0.22, y));

      const message = messages[messageIndexRef.current % messages.length];
      messageIndexRef.current += 1;
      const messageSlot = messageIndexRef.current - 1;

      const hearts = Array.from({ length: HEARTS_PER_TAP }, (_, index) => ({
        id: ++idRef.current,
        dx: (Math.random() - 0.5) * 170 + (index - 1.5) * 14,
        rise: 120 + Math.random() * 120,
        size: 15 + Math.random() * 16,
        delay: index * 0.055 + Math.random() * 0.05,
        dur: 2.1 + Math.random() * 0.9,
        rotate: (Math.random() - 0.5) * 60,
        variant: (messageSlot + index) % VARIANTS.length,
      }));

      const id = ++idRef.current;
      const burst = { id, x, y, hearts, message };
      setBursts((prev) => [...prev.slice(-(MAX_BURSTS - 1)), burst]);
      setTotal((prev) => Math.min(GOAL, prev + HEARTS_PER_TAP));

      const removeIn = (reduce ? 1900 : 3300) + Math.random() * 300;
      const timer = window.setTimeout(() => {
        timersRef.current.delete(timer);
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, removeIn);
      timersRef.current.add(timer);
    },
    [reduce]
  );

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    releaseAt(event.clientX, event.clientY);
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      releaseAt(null, null, true);
    }
  };

  const progress = Math.min(100, (total / GOAL) * 100);
  const reachedGoal = total >= GOAL;

  return (
    <section
      id="hearts"
      data-section="hearts"
      className="hearts-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_25%_8%,rgba(101,13,27,0.32),transparent_56%),linear-gradient(180deg,#080405_0%,#0a0508_55%,#080405_100%)]"
    >
      <div className="section-inner">
        <div className="mx-auto max-w-[50rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">{heartsSection.eyebrow}</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.5rem,6.2vw,5.6rem)] leading-[0.94] text-ivory">
            <Reveal as="span" className="block">
              {heartsSection.titleLead}
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              {heartsSection.titleAccent}
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[31rem]">{heartsSection.subtitle}</p>
          </Reveal>
        </div>

        <Reveal delay={0.1} y={30} amount={0.12} className="mt-10 sm:mt-12">
          <div className="hearts-frame relative mx-auto max-w-[68rem]">
            <div className="relative overflow-hidden rounded-[1.9rem] border border-gold/18 p-[1px] shadow-[0_40px_100px_-44px_rgba(0,0,0,0.95),0_0_80px_-40px_rgba(101,13,27,0.8)]">
              <div
                ref={stageRef}
                role="button"
                tabIndex={0}
                aria-label={`${heartsSection.keyboardHint}. ${total} of ${GOAL} ${heartsSection.countLabel}.`}
                onPointerDown={onPointerDown}
                onKeyDown={onKeyDown}
                className="hearts-stage relative h-[24rem] w-full cursor-pointer touch-manipulation select-none overflow-hidden rounded-[1.85rem] outline-none sm:h-[30rem]"
              >
                {/* backdrop */}
                <div className="hearts-aurora" aria-hidden="true" />
                <div className="hearts-starfield" aria-hidden="true" />

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <span className="hearts-pulse relative grid h-16 w-16 place-items-center rounded-full border border-gold/35 bg-gold/[0.06] text-gold">
                    <Heart size={22} fill="currentColor" strokeWidth={1.3} aria-hidden="true" />
                  </span>
                  <p className="mt-5 font-serif text-[clamp(1.35rem,2.8vw,1.95rem)] font-light italic leading-snug text-ivory/72">
                    {heartsSection.tapHint}
                  </p>
                  <p className="mt-2 text-[0.56rem] font-semibold uppercase tracking-[0.26em] text-gold/55">
                    {heartsSection.keyboardHint}
                  </p>
                </div>

                {/* bursts */}
                <AnimatePresence>
                  {bursts.map((burst) => (
                    <Burst key={burst.id} burst={burst} reduce={reduce} />
                  ))}
                </AnimatePresence>

                {/* veil to keep hint readable behind hearts */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-[1.85rem]"
                  style={{ boxShadow: 'inset 0 0 90px 20px rgba(5,2,4,0.75)' }}
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* counter bar */}
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
              <div className="flex items-baseline gap-2.5">
                <span className="gold-text font-serif text-[2.1rem] font-light leading-none tabular-nums">
                  {total.toLocaleString('en-US')}
                </span>
                <span className="text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-ivory/45">
                  {heartsSection.countLabel}
                </span>
              </div>
              <div className="flex w-full max-w-[16rem] items-center gap-3">
                <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-burgundy via-gold to-blush transition-[width] duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-gold/65 tabular-nums">
                  {reachedGoal ? 'a thousand ♡' : `${Math.round(progress)}% of 1,000`}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.14} className="mt-8 text-center">
          <p className="mx-auto flex max-w-[30rem] items-center justify-center gap-2 font-serif text-[1.08rem] italic leading-snug text-ivory/50">
            <Sparkles size={13} className="shrink-0 text-gold/70" aria-hidden="true" />
            {reachedGoal
              ? 'A thousand little hearts — and I still wouldn’t be done.'
              : 'Every tap is a tiny fraction of how much you’re loved.'}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
