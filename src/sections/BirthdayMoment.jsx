import { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarHeart, Heart, PartyPopper, Sparkles } from 'lucide-react';
import personalData, { fillTokens } from '../data/personalData.js';
import useBirthdayStatus from '../hooks/useBirthdayStatus.js';
import Reveal from '../components/ui/Reveal.jsx';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import { EASE } from '../animations/variants.js';

const { birthdayCopy, showAge } = personalData;

const UNITS = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

const SPECKS = [
  { left: '6%', top: '18%', delay: '0s', color: '#d4af7a', rotate: '18deg' },
  { left: '14%', top: '68%', delay: '.7s', color: '#f5c6d0', rotate: '-24deg' },
  { left: '2%', top: '46%', delay: '1.4s', color: '#fff4e8', rotate: '42deg' },
  { left: '22%', top: '6%', delay: '2.1s', color: '#e88ba0', rotate: '-12deg' },
  { left: '82%', top: '12%', delay: '.4s', color: '#f1d6ab', rotate: '30deg' },
  { left: '94%', top: '40%', delay: '1.1s', color: '#f5c6d0', rotate: '-38deg' },
  { left: '87%', top: '74%', delay: '1.8s', color: '#d4af7a', rotate: '14deg' },
  { left: '74%', top: '92%', delay: '2.5s', color: '#fff4e8', rotate: '52deg' },
  { left: '26%', top: '88%', delay: '.9s', color: '#d4af7a', rotate: '-20deg' },
];

/** Break a sentence into a calm first line and a golden italic second line. */
function splitTitle(title) {
  const comma = title.indexOf(',');
  if (comma > 0 && comma < title.length - 2) {
    return [title.slice(0, comma + 1), title.slice(comma + 1).trim()];
  }
  const lower = title.toLowerCase();
  const isIndex = lower.indexOf(' is ');
  if (isIndex > 0) {
    return [title.slice(0, isIndex), title.slice(isIndex + 1).trim()];
  }
  return [title, ''];
}

export default function BirthdayMoment() {
  const reduce = useReducedMotion();
  const status = useBirthdayStatus(1000);
  const copy = birthdayCopy[status.mode] || birthdayCopy.on;
  const isOn = status.mode === 'on';

  const badge = useMemo(() => {
    const text = fillTokens(copy.badge, { days: status.daysUntil });
    return status.daysUntil === 1 ? text.replace(/\b1 days\b/, '1 day') : text;
  }, [copy.badge, status.daysUntil]);

  const [titleLead, titleTail] = useMemo(() => splitTitle(copy.title), [copy.title]);

  const targetYear = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: status.timeZone,
        year: 'numeric',
      }).format(status.nextBirthday);
    } catch {
      return String(status.localYear);
    }
  }, [status.nextBirthday, status.timeZone, status.localYear]);

  const monthLong = useMemo(() => status.dateLabel.replace(/\s+\d+$/, ''), [status.dateLabel]);
  const StatusIcon = isOn ? PartyPopper : CalendarHeart;

  return (
    <section
      id="birthday"
      data-section="birthday"
      className="birthday-section section-shell relative isolate overflow-clip bg-[linear-gradient(180deg,#080405_0%,#0b0507_48%,#080405_100%)]"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="birthday-halo birthday-halo--a" />
        <div className="birthday-halo birthday-halo--b" />
        <div className="birthday-grid-lines" />
      </div>

      <div className="section-inner">
        <Reveal y={38} amount={0.1} className="mx-auto max-w-[78rem]">
          <div
            className={`birthday-panel birthday-panel--${status.mode} relative overflow-hidden rounded-[1.8rem] border border-gold/24 bg-[linear-gradient(135deg,#3f1020_0%,#240913_44%,#100609_100%)] px-5 py-12 shadow-[0_50px_130px_-46px_rgba(0,0,0,0.95),0_0_90px_-46px_rgba(212,175,122,0.45)] sm:rounded-[2.4rem] sm:px-10 sm:py-14 lg:px-16 lg:py-16`}
          >
            {/* inner atmosphere */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="birthday-panel-glow birthday-panel-glow--a" />
              <div className="birthday-panel-glow birthday-panel-glow--b" />
              <div className="absolute inset-0 opacity-70">
                <GoldenDust
                  count={isOn ? 34 : 24}
                  palette={isOn ? 'ember' : 'rose'}
                  opacity={0.55}
                />
              </div>
              <span className="birthday-arc birthday-arc--left" />
              <span className="birthday-arc birthday-arc--right" />
            </div>

            <div className="relative mx-auto flex max-w-[56rem] flex-col items-center text-center">
              {/* badge */}
              <span
                className={`inline-flex max-w-full items-center justify-center gap-2.5 rounded-full border px-4 py-2 text-[0.56rem] font-semibold uppercase leading-snug tracking-[0.2em] sm:text-[0.6rem] ${
                  isOn
                    ? 'birthday-badge birthday-badge--on border-gold/50 bg-gold/12 text-gold-light'
                    : 'border-gold/28 bg-gold/[0.07] text-gold-light/88'
                }`}
              >
                <StatusIcon size={13} strokeWidth={1.7} className="shrink-0" aria-hidden="true" />
                <span>{badge}</span>
                {isOn && (
                  <span className="relative ml-0.5 flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blush opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blush" />
                  </span>
                )}
              </span>

              {/* title */}
              <h2 className="display mt-6 text-[clamp(2.3rem,5.4vw,4.7rem)] leading-[1.02] text-ivory">
                <span className="block">{titleLead}</span>
                {titleTail && (
                  <em className="gold-text mt-1 block pb-1.5 pr-2 font-light italic">
                    {titleTail}
                  </em>
                )}
              </h2>

              {/* message */}
              <p className="body-copy mx-auto mt-5 max-w-[35rem] text-[0.94rem] sm:text-[1rem]">
                {copy.message}
              </p>

              {/* mode-specific stage */}
              <div className="mt-9 w-full sm:mt-10">
                <AnimatePresence mode="wait" initial={false}>
                  {isOn ? (
                    <motion.div
                      key="on"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
                      className="flex flex-col items-center"
                    >
                      <span className="sr-only">
                        Today is {status.dateLabel}, {status.localYear}.
                      </span>
                      <div className="birthday-orb-wrap" aria-hidden="true">
                        <span className="birthday-orb-glow" />
                        <span className="birthday-orbit birthday-orbit--a" />
                        <span className="birthday-orbit birthday-orbit--b" />
                        {SPECKS.map((speck, index) => (
                          <span
                            key={index}
                            className="birthday-speck"
                            style={{
                              left: speck.left,
                              top: speck.top,
                              background: speck.color,
                              animationDelay: speck.delay,
                              '--speck-rot': speck.rotate,
                            }}
                          />
                        ))}
                        <div className="birthday-orb">
                          <span className="birthday-orb__kicker">Today</span>
                          <span className="birthday-orb__day gold-text">
                            {status.dayNumber}
                          </span>
                          <span className="birthday-orb__month">
                            {monthLong} · {status.localYear}
                          </span>
                          <Heart
                            size={12}
                            fill="currentColor"
                            className="mt-2 text-gold/80"
                            strokeWidth={1.4}
                          />
                        </div>
                      </div>

                      <p className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-gold-light/80 sm:text-[0.6rem]">
                        <span className="h-px w-7 bg-gradient-to-r from-transparent to-gold/60" aria-hidden="true" />
                        {copy.countdownLabel}
                        <span className="h-px w-7 bg-gradient-to-l from-transparent to-gold/60" aria-hidden="true" />
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="countdown"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
                      className="mx-auto w-full max-w-[44rem]"
                    >
                      <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:justify-between">
                        <span className="flex items-center gap-2 text-[0.54rem] font-semibold uppercase tracking-[0.24em] text-gold-light/80">
                          <CalendarHeart size={13} strokeWidth={1.6} aria-hidden="true" />
                          {copy.countdownLabel}
                        </span>
                        <span className="text-[0.52rem] font-semibold uppercase tracking-[0.22em] text-ivory/38">
                          {status.dateLabel}, {targetYear}
                        </span>
                      </div>

                      <div
                        role="group"
                        aria-label={`${copy.countdownLabel}: ${status.countdown.days} days, ${status.countdown.hours} hours, ${status.countdown.minutes} minutes, ${status.countdown.seconds} seconds`}
                        className="mt-4 grid grid-cols-4 gap-2 sm:gap-4"
                      >
                        {UNITS.map((unit) => (
                          <div
                            key={unit.key}
                            className="birthday-unit relative overflow-hidden rounded-[1.1rem] border border-gold/22 bg-[linear-gradient(180deg,rgba(255,244,232,0.085)_0%,rgba(255,244,232,0.025)_46%,rgba(8,4,5,0.4)_100%)] px-1 pb-3 pt-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_16px_36px_-24px_rgba(0,0,0,0.9)] sm:rounded-[1.35rem] sm:pb-4 sm:pt-5"
                          >
                            <span
                              className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
                              aria-hidden="true"
                            />
                            <span className="block font-serif text-[clamp(2.05rem,6.2vw,4.2rem)] font-light leading-none tracking-[-0.03em] text-ivory tabular-nums">
                              {String(status.countdown[unit.key]).padStart(2, '0')}
                            </span>
                            <span className="mt-2 block text-[0.46rem] font-semibold uppercase tracking-[0.22em] text-gold/70 sm:mt-2.5 sm:text-[0.54rem]">
                              {unit.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <p className="mt-4 flex items-center justify-center gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-ivory/40">
                        <Sparkles size={11} className="text-gold/70" aria-hidden="true" />
                        {birthdayCopy.nextBirthdayLabel} · {status.dateLabel}, {targetYear}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* age */}
              {showAge && status.age && (
                <p className="mt-6 font-serif text-[1.08rem] italic leading-snug text-gold-light/82 sm:text-[1.16rem]">
                  {status.age} {birthdayCopy.ageLabel}
                </p>
              )}
            </div>

            {/* corner ornaments */}
            <span className="pointer-events-none absolute left-4 top-4 h-6 w-6 rounded-tl-lg border-l border-t border-gold/35 sm:left-6 sm:top-6 sm:h-8 sm:w-8" aria-hidden="true" />
            <span className="pointer-events-none absolute right-4 top-4 h-6 w-6 rounded-tr-lg border-r border-t border-gold/35 sm:right-6 sm:top-6 sm:h-8 sm:w-8" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 rounded-bl-lg border-b border-l border-gold/35 sm:bottom-6 sm:left-6 sm:h-8 sm:w-8" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 rounded-br-lg border-b border-r border-gold/35 sm:bottom-6 sm:right-6 sm:h-8 sm:w-8" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
