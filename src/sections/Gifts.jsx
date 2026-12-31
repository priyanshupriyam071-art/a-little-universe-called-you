import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Gift, Heart, Mail, Sparkles, Star, Stars } from 'lucide-react';
import personalData, { fillTokens, getPhoto } from '../data/personalData.js';
import { useSound } from '../context/SoundContext.jsx';
import Modal from '../components/ui/Modal.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import { EASE } from '../animations/variants.js';

const { gifts } = personalData;

/* ────────────────────────────────────────────────────────────────────────── */
/*  Gift box illustration (pure CSS + SVG bow)                                */
/* ────────────────────────────────────────────────────────────────────────── */
function GiftBox({ open, opening, tone }) {
  const bowId = `gift-bow-${tone}`;
  return (
    <div className={`gift-box gift-box--${tone} ${opening ? 'is-opening' : ''} ${open ? 'is-opened' : ''}`} aria-hidden="true">
      <span className="gift-box__glow" />
      <span className="gift-box__shadow" />
      <div className="gift-box__body">
        <span className="gift-box__ribbon-v" />
        <span className="gift-box__sheen" />
      </div>
      <div className="gift-box__lid">
        <span className="gift-box__lid-ribbon" />
        <svg className="gift-box__bow" viewBox="0 0 100 56" aria-hidden="true">
          <defs>
            <linearGradient id={bowId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff0d6" />
              <stop offset="0.5" stopColor="#d4af7a" />
              <stop offset="1" stopColor="#a1733f" />
            </linearGradient>
          </defs>
          <path d="M50 34 C36 10 12 4 8 18 C5 30 26 40 50 34 Z" fill={`url(#${bowId})`} />
          <path d="M50 34 C64 10 88 4 92 18 C95 30 74 40 50 34 Z" fill={`url(#${bowId})`} />
          <path d="M50 34 C40 16 22 10 18 20 C16 27 32 34 50 34 Z" fill="rgba(255,255,255,0.22)" />
          <path d="M50 34 C60 16 78 10 82 20 C84 27 68 34 50 34 Z" fill="rgba(255,255,255,0.16)" />
          <ellipse cx="50" cy="35" rx="8" ry="7" fill="#f1d6ab" />
        </svg>
      </div>
      <span className="gift-box__spark gift-box__spark--a">✦</span>
      <span className="gift-box__spark gift-box__spark--b">✧</span>
      <span className="gift-box__spark gift-box__spark--c">✦</span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Gift modal content                                                        */
/* ────────────────────────────────────────────────────────────────────────── */
function GiftContent({ gift }) {
  if (!gift) return null;

  if (gift.type === 'letter') {
    return (
      <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/28 bg-[linear-gradient(155deg,#2c0b15_0%,#17080c_55%,#0c0507_100%)] px-6 py-10 shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95),0_0_90px_-36px_rgba(212,175,122,0.45)] sm:px-12 sm:py-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.32),transparent_66%)] blur-3xl" aria-hidden="true" />
        <Mail className="absolute right-8 top-9 text-gold/25" size={30} strokeWidth={1} aria-hidden="true" />
        <p className="eyebrow !text-[0.55rem]">Surprise {gift.number} · A secret letter</p>
        <h3 id="gift-title" className="display mt-5 pr-8 text-[clamp(2rem,5vw,3.2rem)] leading-[1.02] text-ivory">
          {gift.title}
        </h3>
        <div className="mt-7 space-y-5 font-serif text-[1.15rem] leading-[1.72] text-ivory/84 sm:text-[1.24rem]">
          {gift.paragraph.split('\n\n').map((para, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-[3.8rem] first-letter:leading-[0.78] first-letter:text-gold'
                  : ''
              }
            >
              {para}
            </p>
          ))}
        </div>
        <div className="mt-9 flex items-end justify-between gap-6 border-t border-gold/15 pt-6">
          <span className="flex items-center gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-gold/60">
            <Heart size={11} fill="currentColor" aria-hidden="true" /> sealed with love
          </span>
          <p className="script text-right text-[1.85rem] leading-none text-gold-light">{gift.signoff}</p>
        </div>
      </div>
    );
  }

  if (gift.type === 'memories') {
    const items = (gift.photoIds || []).map((id) => getPhoto(id)).filter(Boolean);
    return (
      <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/25 bg-[linear-gradient(155deg,#250a12_0%,#14070a_58%,#0b0506_100%)] px-5 py-9 shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95)] sm:px-10 sm:py-11">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow !text-[0.55rem]">Surprise {gift.number} · A little album</p>
            <h3 id="gift-title" className="display mt-4 text-[clamp(1.9rem,4.4vw,2.9rem)] leading-[1.04] text-ivory">
              {gift.title}
            </h3>
          </div>
          <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/8 text-gold sm:grid">
            <Sparkles size={17} aria-hidden="true" />
          </span>
        </div>
        <p className="body-copy mt-4 max-w-[36rem] text-[0.95rem]">{gift.intro}</p>

        <div className="mt-7 grid gap-5 sm:grid-cols-3">
          {items.map((photo, index) => (
            <figure
              key={photo.id}
              className={`m-0 ${index === 0 ? 'sm:col-span-2' : ''}`}
            >
              <div
                className={`group relative overflow-hidden rounded-xl border border-gold/20 bg-[#0d0608] ${
                  index === 0 ? 'aspect-[16/10]' : 'aspect-[4/3] sm:aspect-[4/3]'
                }`}
              >
                <SmartImage
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105"
                  style={{ objectPosition: photo.position || '50% 50%' }}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-3.5">
                  <span className="block font-serif text-[0.98rem] italic leading-tight text-ivory/95">
                    {photo.caption}
                  </span>
                  <span className="script mt-0.5 block text-[1.12rem] leading-none text-gold-light/85">
                    {photo.handwritten}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>

        <p className="script mt-6 text-center text-[1.5rem] leading-snug text-blush/80">{gift.outro}</p>
      </div>
    );
  }

  if (gift.type === 'message') {
    return (
      <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/28 bg-[linear-gradient(155deg,#5b1122_0%,#2c0a14_46%,#12070a_100%)] px-6 py-10 text-center shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95),0_0_90px_-36px_rgba(212,175,122,0.42)] sm:px-12 sm:py-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(245,198,208,0.24),transparent_66%)] blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.26),transparent_66%)] blur-3xl" aria-hidden="true" />
        <Stars className="mx-auto text-gold-light/80" size={26} strokeWidth={1.1} aria-hidden="true" />
        <p className="eyebrow eyebrow--center mt-5 !text-[0.55rem]">Surprise {gift.number} · For your day</p>
        <h3 id="gift-title" className="display mt-5 text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.02] text-ivory">
          {fillTokens(gift.heading)}
        </h3>
        <div className="mx-auto mt-6 max-w-[34rem] space-y-4 font-serif text-[1.14rem] leading-[1.72] text-ivory/86 sm:text-[1.2rem]">
          {gift.paragraphs.map((para, index) => (
            <p key={index}>{para}</p>
          ))}
        </div>
        <p className="script mt-7 text-[1.8rem] leading-none text-gold-light">{fillTokens(gift.signoff)}</p>
      </div>
    );
  }

  /* wish / hidden surprise — a golden voucher */
  return (
    <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/35 bg-[linear-gradient(150deg,#f7ead6_0%,#ecd5b6_48%,#d9b88c_100%)] px-6 py-9 text-[#2c1116] shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95),0_0_90px_-30px_rgba(212,175,122,0.55)] sm:px-11 sm:py-11">
      <div className="pointer-events-none absolute inset-3 rounded-[1.15rem] border border-dashed border-[#7c2a33]/35" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(101,13,27,0.22),transparent_66%)] blur-2xl" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <p className="text-[0.55rem] font-bold uppercase tracking-[0.28em] text-[#7a1728]">
            Surprise {gift.number} · A promise
          </p>
          <span className="grid h-12 w-12 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-[#7a1728]/50 text-[#7a1728]">
            <Gift size={19} strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
        <h3
          id="gift-title"
          className="mt-5 font-serif text-[clamp(2.1rem,5vw,3.3rem)] font-medium leading-[1.02] tracking-[-0.02em] text-[#3a0d16]"
        >
          {gift.heading}
        </h3>
        <p className="mt-4 max-w-[35rem] font-serif text-[1.16rem] leading-[1.68] text-[#3a1a1f]/88 sm:text-[1.24rem]">
          {gift.paragraph}
        </p>

        <ul className="mt-7 space-y-2.5 border-t border-[#7a1728]/20 pt-6">
          {gift.conditions.map((condition) => (
            <li key={condition} className="flex items-center gap-3 text-[0.86rem] font-semibold text-[#3a1a1f]/85">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#650d1b] text-[#f7ead6]">
                <Star size={11} fill="currentColor" aria-hidden="true" />
              </span>
              {condition}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-3 border-t border-dashed border-[#7a1728]/25 pt-5">
          <p className="script text-[1.55rem] leading-none text-[#7a1728]">{gift.finePrint}</p>
          <span className="inline-flex rotate-[-2deg] items-center gap-2 rounded-md border border-[#7a1728]/45 px-3 py-1.5 text-[0.52rem] font-bold uppercase tracking-[0.22em] text-[#7a1728]">
            <Heart size={10} fill="currentColor" aria-hidden="true" /> no expiry
          </span>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Gifts() {
  const reduce = useReducedMotion();
  const { playSfx } = useSound();
  const [openingId, setOpeningId] = useState(null);
  const [activeGift, setActiveGift] = useState(null);
  const [opened, setOpened] = useState(() => new Set());
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const unwrap = useCallback(
    (gift) => {
      if (openingId) return;
      playSfx('unwrap');
      setOpeningId(gift.id);
      timerRef.current = window.setTimeout(
        () => {
          setOpeningId(null);
          setOpened((prev) => {
            const next = new Set(prev);
            next.add(gift.id);
            return next;
          });
          setActiveGift(gift);
        },
        reduce ? 150 : 880
      );
    },
    [openingId, playSfx, reduce]
  );

  const closeModal = useCallback(() => setActiveGift(null), []);

  return (
    <section
      id="gifts"
      data-section="gifts"
      className="gifts-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_82%_8%,rgba(101,13,27,0.34),transparent_56%),linear-gradient(180deg,#080405_0%,#0e0609_48%,#080405_100%)]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 opacity-50">
          <GoldenDust count={26} palette="gold" opacity={0.5} />
        </div>
      </div>

      <div className="section-inner relative">
        <div className="mx-auto max-w-[52rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">{gifts.eyebrow}</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.55rem,6.2vw,5.6rem)] leading-[0.94] text-ivory">
            <Reveal as="span" className="block">
              {gifts.titleLead}
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              {gifts.titleAccent}
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[30rem]">{gifts.subtitle}</p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-16 lg:grid-cols-4 lg:gap-7">
          {gifts.items.map((gift, index) => {
            const isOpening = openingId === gift.id;
            const isOpen = opened.has(gift.id);
            const tone = ['burgundy', 'wine', 'blush', 'gold'][index % 4];
            return (
              <motion.div
                key={gift.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: reduce ? 0.25 : 0.8, ease: EASE, delay: reduce ? 0 : index * 0.09 }}
                className="flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => unwrap(gift)}
                  disabled={Boolean(openingId)}
                  aria-label={`${gifts.unwrapLabel}: ${gift.title}`}
                  className="gift-card group flex h-full flex-col items-center rounded-[1.5rem] border border-gold/14 bg-[linear-gradient(160deg,rgba(38,12,20,0.62)_0%,rgba(15,7,10,0.86)_58%,rgba(9,5,7,0.94)_100%)] px-4 pb-6 pt-10 text-center transition-[border-color,transform,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_70px_-34px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(212,175,122,0.45)] disabled:cursor-default sm:px-5 sm:pt-12"
                >
                  <span className="mb-7 block">
                    <GiftBox open={isOpen} opening={isOpening} tone={tone} />
                  </span>

                  <span className="text-[0.5rem] font-semibold uppercase tracking-[0.28em] text-gold/60">
                    Surprise {gift.number}
                  </span>
                  <span className="mt-2.5 block font-serif text-[1.32rem] font-medium leading-[1.15] text-ivory sm:text-[1.46rem]">
                    {gift.title}
                  </span>
                  <span className="mt-2 block max-w-[15rem] font-serif text-[0.95rem] italic leading-snug text-ivory/55">
                    {gift.tagline}
                  </span>

                  <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.05] px-3.5 py-2 text-[0.52rem] font-semibold uppercase tracking-[0.22em] text-gold-light/85 transition-all duration-500 group-hover:border-gold/60 group-hover:bg-gold/12 group-hover:text-gold-light">
                    {isOpening ? (
                      <>
                        <Sparkles size={12} className="animate-spin" aria-hidden="true" /> Unwrapping…
                      </>
                    ) : isOpen ? (
                      <>
                        <Heart size={11} fill="currentColor" aria-hidden="true" /> Open it again
                      </>
                    ) : (
                      <>
                        <Gift size={12} aria-hidden="true" /> {gifts.unwrapLabel}
                      </>
                    )}
                  </span>
                </button>
              </motion.div>
            );
          })}
        </div>

        <Reveal delay={0.1} className="mt-10 text-center">
          <p className="script text-[1.45rem] text-blush/65">
            {opened.size === 0
              ? 'four little boxes, four little pieces of my heart.'
              : opened.size === gifts.items.length
                ? 'you opened them all — and I’d wrap a thousand more.'
                : `${opened.size} of ${gifts.items.length} unwrapped — take your time. ♡`}
          </p>
        </Reveal>
      </div>

      <Modal
        open={Boolean(activeGift)}
        onClose={closeModal}
        labelledBy="gift-title"
        closeLabel="Close surprise"
        zClass="z-[218]"
        panelClassName="w-full max-w-[46rem]"
      >
        <GiftContent gift={activeGift} />
      </Modal>
    </section>
  );
}
