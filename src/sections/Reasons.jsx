import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, RotateCw, Sparkles } from 'lucide-react';
import personalData from '../data/personalData.js';
import Icon from '../components/ui/Icon.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { reasons } = personalData;

function ReasonCard({ reason, index, flipped, onToggle, wide }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 38, rotateX: -6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduce ? 0.25 : 0.85, ease: EASE, delay: reduce ? 0 : (index % 5) * 0.07 }}
      className={`reason-perspective h-[18.5rem] ${wide ? 'lg:col-span-2 xl:col-span-1' : ''}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={flipped}
        aria-label={`${reason.title}. ${flipped ? 'Hide message' : 'Reveal message'}`}
        className={`reason-card group relative h-full w-full text-left ${flipped ? 'is-flipped' : ''}`}
      >
        <span className="reason-card__inner block h-full w-full">
          {/* FRONT */}
          <span
            aria-hidden={flipped}
            className="reason-face reason-face--front absolute inset-0 flex flex-col overflow-hidden rounded-[1.35rem] border border-gold/20 bg-[linear-gradient(158deg,rgba(46,11,19,0.92)_0%,rgba(16,7,10,0.96)_52%,rgba(10,5,7,0.98)_100%)] p-5 sm:p-5 lg:p-5"
          >
            <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.22),transparent_66%)] blur-xl opacity-70 transition-opacity duration-700 group-hover:opacity-100" />
            <span className="relative flex items-start justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold transition-all duration-500 group-hover:scale-110 group-hover:border-gold/55">
                <Icon name={reason.icon} size={18} strokeWidth={1.4} />
              </span>
              <span className="font-serif text-[0.95rem] italic tracking-wider text-gold/45">
                {String(index + 1).padStart(2, '0')}
              </span>
            </span>

            <span className="relative mt-auto block">
              <span className="block font-serif text-[clamp(1.35rem,2vw,1.62rem)] font-medium leading-[1.1] text-ivory">
                {reason.title}
              </span>
              <span className="mt-3 flex items-center gap-2 text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-gold/55 transition-colors duration-500 group-hover:text-gold">
                <RotateCw size={11} strokeWidth={1.8} className="transition-transform duration-700 group-hover:rotate-180" aria-hidden="true" />
                Turn the card
              </span>
            </span>
          </span>

          {/* BACK */}
          <span
            aria-hidden={!flipped}
            className="reason-face reason-face--back absolute inset-0 flex flex-col overflow-hidden rounded-[1.35rem] border border-gold/40 bg-[linear-gradient(150deg,#6a1222_0%,#3b0b17_46%,#170609_100%)] p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,244,232,0.12)] sm:p-6"
          >
            <span className="pointer-events-none absolute -left-12 -top-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(245,198,208,0.26),transparent_66%)] blur-2xl" />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="relative flex items-center justify-between">
              <Sparkles size={15} className="text-gold-light" aria-hidden="true" />
              <span className="font-serif text-[0.82rem] italic text-gold-light/60">{reason.title}</span>
            </span>
            <span className="relative mt-4 flex flex-1 items-center">
              <span className="block font-serif text-[1.06rem] font-normal italic leading-[1.5] text-ivory/95 sm:text-[1.13rem]">
                {reason.message}
              </span>
            </span>
            <span className="relative mt-auto flex items-center justify-between border-t border-gold/20 pt-3">
              <span className="script text-[1.2rem] leading-none text-blush/80">and so much more</span>
              <Heart size={12} fill="currentColor" className="text-blush/80" aria-hidden="true" />
            </span>
          </span>
        </span>
      </button>
    </motion.div>
  );
}

export default function Reasons() {
  const [openSet, setOpenSet] = useState(() => new Set());

  const toggle = (index) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <section
      id="reasons"
      data-section="reasons"
      className="reasons-section section-shell relative overflow-clip bg-[radial-gradient(90%_70%_at_50%_0%,rgba(101,13,27,0.34),transparent_58%),linear-gradient(180deg,#0a0406_0%,#0d0508_50%,#080405_100%)]"
    >
      <div className="section-inner">
        <div className="mx-auto max-w-[54rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">Reasons I adore you</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.5rem,6vw,5.4rem)] leading-[0.96] text-ivory">
            <Reveal as="span" className="block">
              Some things I love
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              about you.
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[34rem]">
              Ten little truths I could write on every wall, every mirror, every page. Tap a card and
              let it turn — like my head does whenever you walk in.
            </p>
          </Reveal>
          <Reveal delay={0.28} className="mt-6 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-gold/30" aria-hidden="true" />
            <span className="text-[0.56rem] font-semibold uppercase tracking-[0.26em] text-gold/70 tabular-nums">
              {openSet.size} of {reasons.length} uncovered
            </span>
            <span className="h-px w-8 bg-gold/30" aria-hidden="true" />
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5 xl:gap-4">
          {reasons.map((reason, index) => (
            <ReasonCard
              key={reason.title}
              reason={reason}
              index={index}
              flipped={openSet.has(index)}
              onToggle={() => toggle(index)}
              wide={index >= 8}
            />
          ))}
        </div>

        <Reveal delay={0.1} className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (openSet.size === reasons.length) setOpenSet(new Set());
              else setOpenSet(new Set(reasons.map((_, index) => index)));
            }}
            className="btn btn-ghost btn-sm"
          >
            <Heart size={13} aria-hidden="true" />
            {openSet.size === reasons.length ? 'Turn them all back' : 'Turn over every card'}
          </button>
        </Reveal>
      </div>
    </section>
  );
}
