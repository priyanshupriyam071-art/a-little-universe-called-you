import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import personalData, { fillTokens } from '../data/personalData.js';
import Modal from '../components/ui/Modal.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { lettersSection, letters } = personalData;
const VARIANTS = ['ivory', 'wine', 'blush', 'ivory', 'blush', 'wine'];

/* ────────────────────────────────────────────────────────────────────────── */
/*  Envelope illustration                                                     */
/* ────────────────────────────────────────────────────────────────────────── */
function Envelope({ variant, opened }) {
  return (
    <span className={`envelope envelope--${variant} ${opened ? 'is-opened' : ''}`} aria-hidden="true">
      <span className="envelope__fold-b" />
      <span className="envelope__flap" />
      <span className="envelope__seal">
        <Heart size={13} fill="currentColor" strokeWidth={1.4} />
      </span>
      {opened && <span className="envelope__opened-tag">opened</span>}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  The opened letter                                                         */
/* ────────────────────────────────────────────────────────────────────────── */
function LetterPaper({ letter }) {
  const reduce = useReducedMotion();
  const paragraphs = letter.body.split('\n\n');
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.11, delayChildren: reduce ? 0 : 0.25 } },
  };
  const item = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.2 } } }
    : {
        hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
      };

  return (
    <div className="letter-paper relative overflow-hidden rounded-[1.3rem] px-6 pb-8 pt-9 text-[#38201d] shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95)] sm:px-12 sm:pb-11 sm:pt-12">
      {/* paper details */}
      <span className="letter-paper__edge" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.55rem] font-bold uppercase tracking-[0.3em] text-[#7a2a33]">
            Open when
          </p>
          <h3
            id="letter-title"
            className="mt-2 font-serif text-[clamp(1.9rem,4.6vw,3rem)] font-medium italic leading-[1.05] tracking-[-0.015em] text-[#4a131d]"
          >
            {letter.when}
          </h3>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#8f1d31,#5a0d19_70%)] text-[#f5c6d0] shadow-[0_8px_18px_-6px_rgba(70,10,20,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
          <Heart size={16} fill="currentColor" strokeWidth={1.3} aria-hidden="true" />
        </span>
      </div>

      <div className="relative mt-6 border-t border-[#7a2a33]/15 pt-6">
        <p className="script text-[1.6rem] leading-none text-[#7a2a33]">
          {fillTokens(lettersSection.toLine)}
        </p>

        <motion.div
          key={letter.id}
          variants={container}
          initial="hidden"
          animate="show"
          className="mt-4 space-y-4 font-serif text-[1.12rem] leading-[1.78] text-[#3b2420] sm:text-[1.22rem]"
        >
          {paragraphs.map((paragraph, index) => (
            <motion.p key={index} variants={item}>
              {paragraph}
            </motion.p>
          ))}
          <motion.p variants={item} className="flex items-center justify-end gap-3 pt-3">
            <span className="h-px w-10 bg-[#7a2a33]/30" aria-hidden="true" />
            <span className="script text-[1.85rem] leading-none text-[#7a2a33]">{letter.signoff}</span>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Letters() {
  const [active, setActive] = useState(null);
  const [opened, setOpened] = useState(() => new Set());
  const closeButtonRef = useRef(null);

  const openLetter = useCallback((letter) => {
    setOpened((prev) => {
      if (prev.has(letter.id)) return prev;
      const next = new Set(prev);
      next.add(letter.id);
      return next;
    });
    setActive(letter);
  }, []);

  const closeLetter = useCallback(() => setActive(null), []);

  /* Allow Left/Right arrows to flip between letters while reading. */
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const current = letters.findIndex((letter) => letter.id === active.id);
      if (current < 0) return;
      const next =
        (current + (event.key === 'ArrowRight' ? 1 : -1) + letters.length) % letters.length;
      openLetter(letters[next]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, openLetter]);

  return (
    <section
      id="letters"
      data-section="letters"
      className="letters-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_15%_10%,rgba(101,13,27,0.3),transparent_56%),linear-gradient(180deg,#080405_0%,#0d0608_50%,#080405_100%)]"
    >
      <div className="section-inner">
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_0.8fr] md:gap-12">
          <div>
            <Reveal>
              <p className="eyebrow">{lettersSection.eyebrow}</p>
            </Reveal>
            <h2 className="display mt-6 text-[clamp(2.6rem,6.4vw,5.8rem)] leading-[0.93] text-ivory">
              <Reveal as="span" className="block">
                {lettersSection.titleLead}
              </Reveal>
              <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
                {lettersSection.titleAccent}
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.2} y={22} className="md:pb-3">
            <p className="body-copy max-w-[24rem] md:ml-auto md:text-right">{lettersSection.subtitle}</p>
            <div className="mt-5 flex items-center gap-3 md:justify-end">
              <span className="text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-gold/70 tabular-nums">
                {opened.size} of {letters.length} opened
              </span>
              <MailOpen size={14} className="text-gold/70" aria-hidden="true" />
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-7">
          {letters.map((letter, index) => {
            const variant = VARIANTS[index % VARIANTS.length];
            const isOpened = opened.has(letter.id);
            return (
              <motion.div
                key={letter.id}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.8, ease: EASE, delay: (index % 3) * 0.08 }}
              >
                <button
                  type="button"
                  onClick={() => openLetter(letter)}
                  aria-label={`Open the letter for when ${letter.when}`}
                  className="letter-card group flex h-full w-full flex-col rounded-[1.5rem] border border-gold/14 bg-[linear-gradient(160deg,rgba(38,12,20,0.6)_0%,rgba(15,7,10,0.86)_58%,rgba(9,5,7,0.94)_100%)] p-4 text-left transition-[border-color,transform,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_70px_-34px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(212,175,122,0.42)] sm:p-5"
                >
                  <span className="relative block">
                    <Envelope variant={variant} opened={isOpened} />
                  </span>
                  <span className="mt-6 flex flex-1 flex-col px-1 pb-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-[0.52rem] font-semibold uppercase tracking-[0.26em] text-gold/65">
                        {letter.preview}
                      </span>
                      <span className="font-serif text-[0.86rem] italic text-gold/40">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                    <span className="mt-2 block font-serif text-[1.58rem] font-medium italic leading-[1.12] text-ivory">
                      Open when {letter.when}.
                    </span>
                    <span className="mt-4 inline-flex items-center gap-2 text-[0.54rem] font-semibold uppercase tracking-[0.22em] text-ivory/45 transition-colors duration-500 group-hover:text-gold-light">
                      <Sparkles size={11} aria-hidden="true" />
                      {lettersSection.openHint}
                    </span>
                  </span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(active)}
        onClose={closeLetter}
        labelledBy="letter-title"
        closeLabel={lettersSection.closeLabel}
        zClass="z-[216]"
        panelClassName="w-full max-w-[44rem]"
      >
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 26, rotateX: -12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            style={{ transformPerspective: 1200 }}
          >
            <LetterPaper letter={active} />
            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-ivory/40">
                {letters.findIndex((l) => l.id === active.id) + 1} / {letters.length} · use ← → to read another
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLetter}
                className="btn btn-ghost btn-sm"
              >
                {lettersSection.closeLabel}
              </button>
            </div>
          </motion.div>
        )}
      </Modal>
    </section>
  );
}
