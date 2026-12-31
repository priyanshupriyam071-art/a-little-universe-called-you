import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Feather,
  Flame,
  Gift,
  Heart,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSound } from '../context/SoundContext.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { future } = personalData;
const WISH_ICONS = [Sun, Heart, Sparkles, Star, Feather, Moon, Flame, Gift];
const BUCKET_KEY = 'alu:bucket';
const TOTAL = Math.max(1, future.bucket.length);

function readBucket() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(BUCKET_KEY) || '[]');
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter((n) => Number.isInteger(n) && n >= 0 && n < future.bucket.length)
    );
  } catch {
    return new Set();
  }
}

export default function Future() {
  const reduce = useReducedMotion();
  const { playSfx } = useSound();
  const [checked, setChecked] = useState(readBucket);

  useEffect(() => {
    try {
      sessionStorage.setItem(BUCKET_KEY, JSON.stringify(Array.from(checked)));
    } catch {
      /* private mode — choices still work for this visit */
    }
  }, [checked]);

  const toggle = (index) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
    playSfx('pop');
  };

  const clearAll = () => {
    setChecked(new Set());
    playSfx('pop');
  };

  const count = checked.size;
  const allChecked = count >= future.bucket.length;
  const percent = useMemo(() => Math.round((count / TOTAL) * 100), [count]);

  return (
    <section
      id="future"
      data-section="future"
      className="future-section section-shell relative isolate overflow-clip bg-[linear-gradient(180deg,#080405_0%,#0c0508_48%,#080405_100%)]"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="future-halo future-halo--a" />
        <div className="future-halo future-halo--b" />
      </div>

      <div className="section-inner">
        {/* Header */}
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_0.8fr] md:gap-12">
          <div>
            <Reveal>
              <p className="eyebrow">{future.eyebrow}</p>
            </Reveal>
            <h2 className="display mt-6 text-[clamp(2.6rem,6.4vw,5.9rem)] leading-[0.93] text-ivory">
              <Reveal as="span" className="block">
                {future.titleLead}
              </Reveal>
              <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
                {future.titleAccent}
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.2} y={22} className="md:pb-3">
            <p className="body-copy max-w-[25rem] md:ml-auto md:text-right">{future.subtitle}</p>
            <div className="mt-5 flex items-center gap-3 md:justify-end">
              <span className="thin-rule hidden max-w-[5rem] md:block" />
              <span className="script text-[1.4rem] leading-none text-blush/70">
                today, tomorrow, always
              </span>
            </div>
          </Reveal>
        </div>

        {/* Wishes for you */}
        <div className="mt-12 lg:mt-16">
          <Reveal className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-gold/30 bg-gold/[0.06] text-gold">
              <Sparkles size={14} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <h3 className="font-serif text-[1.25rem] font-medium italic leading-none text-ivory/88 sm:text-[1.4rem]">
              {future.wishesTitle}
            </h3>
            <span className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" aria-hidden="true" />
          </Reveal>

          <ul className="mt-6 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {future.wishes.map((wish, index) => {
              const WishIcon = WISH_ICONS[index % WISH_ICONS.length] || Sparkles;
              return (
                <motion.li
                  key={wish}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: reduce ? 0.25 : 0.8,
                    ease: EASE,
                    delay: reduce ? 0 : (index % 4) * 0.07,
                  }}
                  className="wish-slip flex items-start gap-3.5 rounded-2xl border border-gold/14 bg-[linear-gradient(150deg,rgba(42,12,21,0.66)_0%,rgba(16,7,11,0.88)_58%,rgba(10,5,7,0.95)_100%)] px-4 py-4 sm:px-5 sm:py-5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/[0.06] text-gold">
                    <WishIcon size={15} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.48rem] font-semibold uppercase tracking-[0.26em] text-gold/55">
                      Wish {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-1.5 block font-serif text-[1.16rem] leading-[1.25] text-ivory/90">
                      {wish}
                    </span>
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* Someday list */}
        <Reveal delay={0.08} y={36} amount={0.08} className="mt-10 sm:mt-12">
          <div className="future-board relative overflow-hidden rounded-[1.8rem] border border-gold/20 bg-[linear-gradient(140deg,rgba(54,14,25,0.72)_0%,rgba(23,9,13,0.9)_48%,rgba(10,5,7,0.96)_100%)] p-5 shadow-[0_44px_110px_-46px_rgba(0,0,0,0.95),0_0_80px_-42px_rgba(212,175,122,0.4)] sm:rounded-[2.2rem] sm:p-8 lg:p-10">
            <div
              className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(140,25,45,0.55),transparent_68%)] blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.2),transparent_68%)] blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
              {/* Left: title + progress + quote */}
              <div className="flex flex-col">
                <p className="eyebrow !text-[0.56rem]">Someday</p>
                <h3 className="display mt-4 text-[clamp(2.05rem,3.9vw,3.25rem)] leading-[0.98] text-ivory">
                  {future.bucketTitle}
                </h3>
                <p className="body-copy mt-4 max-w-[24rem] text-[0.92rem]">{future.bucketHint}</p>

                <div className="mt-7">
                  <div className="flex items-end justify-between gap-3">
                    <span className="font-serif text-[2.25rem] font-light leading-none text-gold-light tabular-nums">
                      {count}
                      <span className="text-[1.2rem] text-ivory/30"> / {future.bucket.length}</span>
                    </span>
                    <span className="pb-0.5 text-right text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-ivory/42">
                      {allChecked ? 'every someday, chosen' : 'somedays chosen'}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Someday list progress"
                    aria-valuemin={0}
                    aria-valuemax={future.bucket.length}
                    aria-valuenow={count}
                    className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/10"
                  >
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-burgundy via-gold to-blush shadow-[0_0_12px_rgba(212,175,122,0.65)] transition-[width] duration-700 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-gold/16 bg-black/20 px-4 py-4 sm:px-5 sm:py-5">
                  <p className="font-serif text-[1.14rem] font-light italic leading-[1.42] text-ivory/78 sm:text-[1.2rem]">
                    {future.quote}
                  </p>
                  <p className="script mt-3 text-[1.35rem] leading-none text-blush/75">
                    — and I mean every word.
                  </p>
                </div>

                <AnimatePresence>
                  {count > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: reduce ? 0.15 : 0.4, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={clearAll}
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/20 px-3.5 py-2 text-[0.52rem] font-semibold uppercase tracking-[0.2em] text-ivory/50 transition-colors hover:border-gold/50 hover:text-gold-light"
                      >
                        <RotateCcw size={11} strokeWidth={1.8} aria-hidden="true" />
                        Start the list over
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right: interactive list */}
              <div>
                <ul className="flex list-none flex-col gap-3 p-0">
                  {future.bucket.map((item, index) => {
                    const isChecked = checked.has(index);
                    return (
                      <motion.li
                        key={item.title}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, x: 22 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: reduce ? 0.25 : 0.7,
                          ease: EASE,
                          delay: reduce ? 0 : index * 0.06,
                        }}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => toggle(index)}
                          className={`bucket-item group flex w-full items-start gap-4 rounded-2xl border px-4 py-4 text-left sm:px-5 ${
                            isChecked
                              ? 'border-gold/42 bg-gold/[0.085] shadow-[0_18px_46px_-30px_rgba(0,0,0,0.95),0_0_44px_-28px_rgba(212,175,122,0.65)]'
                              : 'border-gold/12 bg-white/[0.022] hover:bg-white/[0.04]'
                          }`}
                        >
                          <span
                            className={`bucket-check mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
                              isChecked
                                ? 'border-gold bg-[linear-gradient(135deg,#f6ddb4_0%,#d4af7a_60%,#b98a55_100%)] text-[#2a0b10] shadow-[0_0_22px_-4px_rgba(212,175,122,0.8)]'
                                : 'border-gold/30 bg-black/25 text-gold/0 group-hover:text-gold/50'
                            }`}
                            aria-hidden="true"
                          >
                            <Heart size={12} fill="currentColor" strokeWidth={1.4} />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-3">
                              <span
                                className={`font-serif text-[1.18rem] font-medium leading-[1.22] transition-colors duration-500 sm:text-[1.34rem] ${
                                  isChecked
                                    ? 'text-gold-light'
                                    : 'text-ivory/88 group-hover:text-ivory'
                                }`}
                              >
                                {item.title}
                              </span>
                              <span className="shrink-0 font-serif text-[0.8rem] italic text-gold/40">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                            </span>

                            <AnimatePresence initial={false}>
                              {isChecked && (
                                <motion.span
                                  key="note"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: reduce ? 0.12 : 0.45, ease: EASE }}
                                  className="block overflow-hidden text-left"
                                >
                                  <span className="script mt-1.5 block text-[1.36rem] leading-[1.25] text-blush/88">
                                    {item.note}
                                  </span>
                                </motion.span>
                              )}
                            </AnimatePresence>

                            {!isChecked && (
                              <span className="mt-1.5 block text-[0.47rem] font-semibold uppercase tracking-[0.22em] text-ivory/28 transition-colors duration-500 group-hover:text-gold/60">
                                tap to say yes
                              </span>
                            )}
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>

                <AnimatePresence>
                  {allChecked && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduce ? 0.15 : 0.6, ease: EASE }}
                      className="script mt-5 text-center text-[1.5rem] leading-snug text-blush/85"
                    >
                      every single one — and a hundred more. ♡
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
