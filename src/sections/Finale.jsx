import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, Heart, RotateCcw, Sparkles } from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSecrets } from '../context/SecretContext.jsx';
import { scrollToTop } from '../lib/scroll.js';
import SmartImage from '../components/ui/SmartImage.jsx';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import { EASE } from '../animations/variants.js';

const { finale, easterEggs, name } = personalData;

const BURST_DOTS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.2;
  const distance = 58 + (i % 4) * 13;
  return {
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance) - 8,
    color: ['#f5c6d0', '#f1d6ab', '#fff4e8', '#e88ba0'][i % 4],
  };
});

function splitGreeting(text) {
  const comma = text.indexOf(',');
  if (comma > 0 && comma < text.length - 2) {
    return [text.slice(0, comma + 1), text.slice(comma + 1).trim()];
  }
  return [text, ''];
}

export default function Finale({ onReplay }) {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const tapTimerRef = useRef(null);
  const { discover, discovered } = useSecrets();
  const [tapCount, setTapCount] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const foundHeart = discovered('heart');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  const [greetingOne, greetingTwo] = useMemo(() => splitGreeting(finale.greeting), []);

  useEffect(
    () => () => {
      window.clearTimeout(tapTimerRef.current);
    },
    []
  );

  const handleHeart = useCallback(() => {
    const next = tapCount + 1;
    if (next >= 3) {
      window.clearTimeout(tapTimerRef.current);
      setTapCount(0);
      setBurstKey((key) => key + 1);
      discover('heart', {
        title: easterEggs.heartTriple.title,
        message: easterEggs.heartTriple.message,
      });
      return;
    }
    setTapCount(next);
    window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => setTapCount(0), 1500);
  }, [discover, tapCount]);

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.13,
        delayChildren: reduce ? 0 : 0.08,
      },
    },
  };

  const item = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.25 } } }
    : {
        hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
        show: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.95, ease: EASE },
        },
      };

  const accent = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.25 } } }
    : {
        hidden: { opacity: 0, y: 34, scale: 0.97, filter: 'blur(12px)' },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          transition: { duration: 1.15, ease: EASE },
        },
      };

  const pop = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.25 } } }
    : {
        hidden: { opacity: 0, scale: 0.6, y: 16 },
        show: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.9, ease: EASE },
        },
      };

  return (
    <section
      id="finale"
      ref={sectionRef}
      data-section="finale"
      aria-label="Happy Birthday"
      className="finale-section relative flex min-h-[100svh] flex-col overflow-hidden bg-[#070405]"
    >
      {/* cinematic photo background */}
      <motion.div
        className="finale-bg"
        style={reduce ? undefined : { y: bgY }}
        aria-hidden="true"
      >
        <SmartImage
          src={finale.image}
          alt=""
          priority
          className="h-full w-full object-cover"
          style={{ objectPosition: finale.imagePosition || '50% 50%' }}
        />
      </motion.div>
      <div className="finale-veil" aria-hidden="true" />
      <div className="finale-particles" aria-hidden="true">
        <GoldenDust count={46} palette="ember" opacity={0.82} interactive />
      </div>

      {/* ambient edge lines */}
      <div
        className="pointer-events-none absolute left-7 top-1/2 z-10 hidden -translate-y-1/2 items-center gap-4 xl:flex"
        aria-hidden="true"
      >
        <span className="h-20 w-px bg-gradient-to-b from-transparent via-gold/40 to-transparent" />
        <span className="text-[0.5rem] font-semibold uppercase tracking-[0.34em] text-ivory/32 [writing-mode:vertical-rl]">
          and I would choose you, every single time
        </span>
      </div>
      <div
        className="pointer-events-none absolute right-7 top-1/2 z-10 hidden -translate-y-1/2 items-center gap-4 xl:flex"
        aria-hidden="true"
      >
        <span className="rotate-180 text-[0.5rem] font-semibold uppercase tracking-[0.34em] text-ivory/32 [writing-mode:vertical-rl]">
          a little universe called you
        </span>
        <span className="h-20 w-px bg-gradient-to-b from-transparent via-gold/40 to-transparent" />
      </div>

      {/* main content */}
      <motion.div
        className="section-inner relative z-10 flex flex-1 flex-col items-center justify-center pb-10 pt-28 text-center sm:pb-12 sm:pt-32"
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.12 }}
      >
        <motion.p
          variants={item}
          className="eyebrow eyebrow--center !text-[0.58rem] !tracking-[0.34em] text-gold/85"
        >
          {finale.eyebrow}
        </motion.p>

        <motion.p
          variants={item}
          className="mx-auto mt-6 max-w-[40rem] font-serif text-[clamp(1.15rem,2.3vw,1.7rem)] font-light leading-[1.45] text-ivory/76"
        >
          {finale.lineOne}
        </motion.p>

        <motion.p
          variants={accent}
          className="gold-text mx-auto mt-3 max-w-[52rem] pb-2 pr-1 font-serif text-[clamp(2.2rem,5.8vw,5.1rem)] font-light italic leading-[1.05] tracking-[-0.02em]"
        >
          {finale.lineTwo}
        </motion.p>

        <motion.div variants={item} className="mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/55 sm:w-16" />
          <Sparkles size={14} className="text-gold/80" strokeWidth={1.5} />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/55 sm:w-16" />
        </motion.div>

        <motion.h2
          variants={item}
          className="display mt-5 text-[clamp(2.45rem,6.7vw,6.2rem)] leading-[0.95] text-ivory"
        >
          <span className="block">{greetingOne}</span>
          {greetingTwo && (
            <em className="gold-text mt-1 block pb-2 pr-2 font-light italic">{greetingTwo}</em>
          )}
        </motion.h2>

        {/* secret heart */}
        <motion.div variants={pop} className="mt-6 flex flex-col items-center sm:mt-7">
          <div className="relative inline-flex">
            {burstKey > 0 && (
              <span key={burstKey} className="pointer-events-none absolute inset-0" aria-hidden="true">
                <span className="finale-heart__pulse-ring" />
                {BURST_DOTS.map((dot, index) => (
                  <span
                    key={index}
                    className="finale-dot"
                    style={{
                      '--fx': `${dot.x}px`,
                      '--fy': `${dot.y}px`,
                      background: dot.color,
                      animationDelay: `${(index % 5) * 0.025}s`,
                    }}
                  />
                ))}
              </span>
            )}
            <button
              type="button"
              onClick={handleHeart}
              aria-label={finale.heartHint}
              className="finale-heart"
            >
              <span className="finale-heart__ring" aria-hidden="true" />
              <span className="finale-heart__ring finale-heart__ring--delay" aria-hidden="true" />
              <Heart
                size={30}
                fill="currentColor"
                strokeWidth={1.2}
                className="relative"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  foundHeart || index < tapCount ? 'w-5 bg-gold' : 'w-1.5 bg-white/25'
                }`}
              />
            ))}
          </div>

          <p className="mt-3 max-w-[21rem] text-[0.52rem] font-semibold uppercase leading-relaxed tracking-[0.22em] text-ivory/48">
            {finale.heartHint}
          </p>
          {foundHeart && (
            <p
              role="status"
              className="mt-2 flex items-center gap-2 font-serif text-[1rem] italic text-gold-light/88"
            >
              <Sparkles size={12} aria-hidden="true" />
              {easterEggs.heartTriple.title}
            </p>
          )}
        </motion.div>

        {/* actions */}
        <motion.div
          variants={item}
          className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            onClick={onReplay}
            className="btn btn-gold finale-replay w-full !px-7 sm:w-auto"
          >
            <RotateCcw size={14} strokeWidth={1.9} aria-hidden="true" />
            <span>{finale.replay}</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToTop({ immediate: false, duration: 1.8 })}
            className="btn btn-ghost w-full !px-7 sm:w-auto"
          >
            <ArrowUp size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>{finale.backToTop}</span>
          </button>
        </motion.div>
      </motion.div>

      {/* footer */}
      <footer className="relative z-10 mt-auto w-full">
        <div className="section-inner flex flex-col items-center justify-between gap-3 border-t border-gold/14 py-6 text-center sm:flex-row sm:gap-6 sm:text-left">
          <p className="flex items-center gap-2.5 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-ivory/52">
            <Heart size={12} className="shrink-0 text-blush" fill="currentColor" aria-hidden="true" />
            {finale.footer}
          </p>
          <p className="script text-[1.4rem] leading-none text-gold-light/72">
            for {name}, always ♡
          </p>
        </div>
      </footer>
    </section>
  );
}
