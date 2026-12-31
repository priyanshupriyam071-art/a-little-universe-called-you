import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  CalendarHeart,
  Heart,
  PartyPopper,
  Sparkles,
} from 'lucide-react';
import personalData, { fillTokens } from '../data/personalData.js';
import useBirthdayStatus from '../hooks/useBirthdayStatus.js';
import { EASE } from '../animations/variants.js';
import { scrollToTarget } from '../lib/scroll.js';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';

gsap.registerPlugin(ScrollTrigger);

const { hero, birthdayCopy } = personalData;

export default function Hero({ ready = false }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const reduce = useReducedMotion();
  const status = useBirthdayStatus(60000);
  const copy = birthdayCopy[status.mode] || birthdayCopy.on;
  const badge = fillTokens(copy.badge, { days: status.daysUntil });
  const StatusIcon = status.mode === 'on' ? PartyPopper : status.mode === 'before' ? CalendarHeart : Heart;

  useEffect(() => {
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      gsap.to(bgRef.current, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduce]);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0.02 : 0.12, delayChildren: reduce ? 0 : 0.1 } },
  };
  const rise = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }
    : {
        hidden: { opacity: 0, y: 34, filter: 'blur(10px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease: EASE } },
      };
  const lineMask = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }
    : {
        hidden: { y: '112%' },
        show: { y: '0%', transition: { duration: 1.2, ease: EASE } },
      };

  return (
    <section
      id="home"
      ref={sectionRef}
      data-section="home"
      className="hero relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink"
      aria-label="Happy Birthday"
    >
      {/* Cinematic background */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden={false}>
        <div ref={bgRef} className="absolute inset-x-0 -top-[8%] h-[116%] will-change-transform">
          <SmartImage
            src={personalData.heroImage}
            alt={`${personalData.name} and me — a birthday portrait`}
            priority
            className="hidden h-full w-full object-cover lg:block"
            style={{ objectPosition: personalData.heroPosition || 'center 32%' }}
          />
          <SmartImage
            src={personalData.heroImageMobile || personalData.heroImage}
            alt={`${personalData.name} — a birthday portrait`}
            priority
            className="h-full w-full object-cover lg:hidden"
            style={{ objectPosition: personalData.heroPositionMobile || personalData.heroPosition || 'center 32%' }}
          />
        </div>

        {/* readability & mood overlays */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.72)_0%,rgba(8,8,8,0.1)_25%,rgba(8,8,8,0.32)_52%,rgba(8,8,8,0.86)_84%,#080808_100%)]" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,8,8,0.9)_0%,rgba(8,8,8,0.55)_34%,rgba(8,8,8,0.08)_70%,rgba(8,8,8,0.25)_100%)] lg:block" />
        <div className="absolute inset-0 bg-[radial-gradient(75%_60%_at_78%_38%,rgba(101,13,27,0.32),transparent_62%)] mix-blend-screen" />
        <div className="hero-leak hero-leak--a" />
        <div className="hero-leak hero-leak--b" />
        <GoldenDust count={42} palette="ember" opacity={0.86} interactive className="z-[2]" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-ink to-transparent" />
      </div>

      {/* Content */}
      <div className="section-inner relative z-10 flex flex-1 flex-col justify-center pb-24 pt-28 sm:pb-28 sm:pt-32 lg:pb-32 lg:pt-36">
        <motion.div
          className="flex max-w-[74rem] flex-col items-center text-center lg:items-start lg:text-left"
          variants={container}
          initial="hidden"
          animate={ready ? 'show' : 'hidden'}
        >
          <motion.div
            variants={rise}
            className="mb-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[0.6rem] font-semibold uppercase tracking-[0.32em] text-gold sm:mb-8 lg:justify-start"
          >
            <Sparkles size={12} strokeWidth={1.6} aria-hidden="true" />
            <span>{fillTokens(hero.eyebrow)}</span>
            <span className="hidden h-3 w-px bg-gold/35 sm:inline-block" aria-hidden="true" />
            <span className="text-ivory/50">
              {status.monthName} {status.dayNumber}
            </span>
          </motion.div>

          <h1 className="hero-title display text-ivory">
            <span className="hero-title-clip block overflow-hidden pb-1">
              <motion.span variants={lineMask} className="hero-title-line block">
                {hero.titleLineOne}
              </motion.span>
            </span>
            <span className="hero-title-clip block overflow-hidden pb-2 sm:pb-3">
              <motion.span variants={lineMask} className="hero-title-line hero-title-line--accent block">
                <span className="gold-text">{hero.titleLineTwo}</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-6 max-w-[34rem] font-serif text-[clamp(1.25rem,2.2vw,1.85rem)] font-light italic leading-[1.35] text-ivory/82 sm:mt-7"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            variants={rise}
            className="mt-8 flex w-full flex-col items-center gap-4 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start"
          >
            <button
              type="button"
              onClick={() => scrollToTarget('universe', { offset: -4 })}
              className="btn btn-gold hero-cta group max-w-full !px-5 sm:!px-7"
            >
              <span>{hero.cta}</span>
              <ArrowDown
                size={15}
                strokeWidth={1.8}
                className="shrink-0 transition-transform duration-500 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <div
              className={`hero-status inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] ${
                status.mode === 'on'
                  ? 'hero-status--on border-gold/45 bg-gold/10 text-gold-light'
                  : status.mode === 'after'
                    ? 'border-blush/30 bg-blush/[0.07] text-blush'
                    : 'border-white/15 bg-white/[0.04] text-ivory/72'
              }`}
            >
              <StatusIcon size={14} strokeWidth={1.7} aria-hidden="true" />
              <span>{badge}</span>
              {status.mode === 'on' && (
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blush opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blush" />
                </span>
              )}
            </div>
          </motion.div>

          {personalData.showAge && status.age && (
            <motion.p variants={rise} className="mt-5 font-serif text-base italic text-gold-light/75">
              {status.age} {birthdayCopy.ageLabel}
            </motion.p>
          )}
        </motion.div>
      </div>

      {/* vertical side note (desktop) */}
      <motion.div
        className="pointer-events-none absolute bottom-28 right-8 z-10 hidden items-center gap-4 xl:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: ready ? 1.3 : 0, duration: 1.2 }}
        aria-hidden="true"
      >
        <span className="h-20 w-px bg-gradient-to-b from-transparent via-gold/45 to-transparent" />
        <span className="text-[0.55rem] font-semibold uppercase tracking-[0.34em] text-ivory/42 [writing-mode:vertical-rl]">
          {hero.sideNote}
        </span>
      </motion.div>

      {/* scroll hint */}
      <motion.div
        className="hero-scroll-hint pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden flex-col items-center gap-2.5 lg:flex"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: ready ? 1 : 0, y: 0 }}
        transition={{ delay: ready ? 1.5 : 0, duration: 1 }}
        aria-hidden="true"
      >
        <span className="text-[0.54rem] font-semibold uppercase tracking-[0.32em] text-ivory/38">
          {hero.scrollHint}
        </span>
        <span className="relative h-9 w-px overflow-hidden bg-white/12">
          <span className="hero-scroll-line absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-gold to-transparent" />
        </span>
      </motion.div>
    </section>
  );
}
