import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles, Stars } from 'lucide-react';
import personalData from '../data/personalData.js';
import { useIsDesktop } from '../hooks/useMediaQuery.js';
import { getLenis } from '../lib/scroll.js';
import Modal from '../components/ui/Modal.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

gsap.registerPlugin(ScrollTrigger);

const { memories, future } = personalData;
const TOTAL = memories.length;

/* ────────────────────────────────────────────────────────────────────────── */
/*  Hidden memory modal                                                       */
/* ────────────────────────────────────────────────────────────────────────── */
function MemoryModal({ index, onClose }) {
  const memory = index !== null ? memories[index] : null;
  return (
    <Modal
      open={index !== null}
      onClose={onClose}
      labelledBy="memory-title"
      closeLabel="Close this memory"
      zClass="z-[215]"
      panelClassName="w-full max-w-[54rem] overflow-hidden rounded-[1.6rem] border border-gold/25 bg-[linear-gradient(155deg,#270a13_0%,#13070a_58%,#0a0507_100%)] shadow-[0_50px_130px_-36px_rgba(0,0,0,0.95),0_0_90px_-34px_rgba(212,175,122,0.4)]"
    >
      {memory && (
        <div>
          <div className="relative h-52 overflow-hidden sm:h-72">
            <SmartImage
              src={memory.image}
              alt={memory.title}
              priority
              className="h-full w-full object-cover"
              style={{ objectPosition: memory.position || '50% 50%' }}
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,5,7,0.25)_0%,transparent_35%,rgba(19,7,10,0.88)_100%)]" />
            <span className="absolute bottom-5 left-6 inline-flex items-center gap-2.5 rounded-full border border-gold/30 bg-black/35 px-3.5 py-1.5 text-[0.54rem] font-semibold uppercase tracking-[0.24em] text-gold-light backdrop-blur-md sm:left-9">
              <span className="font-serif text-[0.78rem] italic tracking-normal">Chapter {memory.chapter}</span>
              <span className="h-3 w-px bg-gold/35" aria-hidden="true" />
              {memory.date}
            </span>
          </div>

          <div className="px-6 pb-9 pt-6 sm:px-11 sm:pb-11 sm:pt-7">
            <h3
              id="memory-title"
              className="display text-[clamp(1.95rem,4.2vw,3.05rem)] leading-[1.02] text-ivory"
            >
              {memory.title}
            </h3>
            <div className="mt-6 flex gap-5">
              <span
                className="w-px shrink-0 bg-gradient-to-b from-gold/70 via-gold/25 to-transparent"
                aria-hidden="true"
              />
              <div>
                <p className="mb-3 flex items-center gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-gold/65">
                  <Sparkles size={12} aria-hidden="true" /> The memory tucked inside
                </p>
                <p className="font-serif text-[1.14rem] leading-[1.72] text-ivory/88 sm:text-[1.26rem]">
                  {memory.memory}
                </p>
              </div>
            </div>
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-gold/12 pt-5">
              <span className="text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-ivory/35">
                {String(index + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
              </span>
              <span className="script text-[1.6rem] leading-none text-blush/80">
                a memory kept safe ♡
              </span>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Horizontal (desktop) chapter card                                         */
/* ────────────────────────────────────────────────────────────────────────── */
function HorizontalCard({ memory, index, onOpen, cardRef }) {
  return (
    <article
      ref={cardRef}
      className="tl-card relative flex h-[min(63vh,34rem)] w-[min(62vw,46rem)] shrink-0 overflow-hidden rounded-[1.8rem] border border-gold/18 bg-[linear-gradient(150deg,rgba(44,11,19,0.9)_0%,rgba(17,8,11,0.95)_52%,rgba(10,5,7,0.98)_100%)] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95)]"
    >
      <div className="relative w-[41%] shrink-0 overflow-hidden">
        <SmartImage
          src={memory.image}
          alt={memory.title}
          className="h-full w-full object-cover"
          style={{ objectPosition: memory.position || '50% 50%' }}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,4,5,0.35)_0%,transparent_30%,rgba(10,5,7,0.62)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#150809] to-transparent"
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute left-5 top-5 font-serif text-[2.8rem] italic leading-none text-ivory/30">
          {memory.chapter}
        </span>
        <span className="absolute bottom-5 left-5 right-5 flex items-center gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-gold-light/90">
          <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
          {memory.date}
        </span>
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col justify-center px-7 py-7 xl:px-9">
        <span className="pointer-events-none absolute right-6 top-5 select-none font-serif text-[4.8rem] italic leading-none text-gold/[0.07]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <p className="eyebrow !text-[0.52rem]">Chapter {memory.chapter}</p>
        <h3 className="mt-4 font-serif text-[clamp(1.7rem,2.5vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.015em] text-ivory">
          {memory.title}
        </h3>
        <p className="body-copy mt-4 text-[0.92rem] leading-[1.8]">{memory.description}</p>
        <button
          type="button"
          onClick={onOpen}
          className="group mt-6 inline-flex items-center gap-2.5 self-start rounded-full border border-gold/35 bg-gold/[0.06] px-4 py-2.5 text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-gold-light transition-all duration-500 hover:border-gold hover:bg-gold/15 hover:shadow-[0_0_34px_-12px_rgba(212,175,122,0.7)]"
        >
          <Heart
            size={12}
            fill="currentColor"
            className="transition-transform duration-500 group-hover:scale-125"
            aria-hidden="true"
          />
          Open the hidden memory
        </button>
      </div>
    </article>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Vertical chapter card (mobile / reduced motion)                           */
/* ────────────────────────────────────────────────────────────────────────── */
function VerticalCard({ memory, index, onOpen }) {
  return (
    <Reveal as="li" className="relative pl-12 sm:pl-16" y={34} amount={0.12} delay={0.04}>
      {/* marker */}
      <span
        className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-[#12070a] font-serif text-[0.86rem] italic text-gold-light shadow-[0_0_0_5px_#0a0506]"
        aria-hidden="true"
      >
        {memory.chapter}
      </span>

      <article className="overflow-hidden rounded-[1.4rem] border border-gold/16 bg-[linear-gradient(155deg,rgba(42,11,19,0.82)_0%,rgba(16,8,11,0.94)_58%,rgba(10,5,7,0.97)_100%)] shadow-[0_28px_70px_-36px_rgba(0,0,0,0.9)]">
        <button
          type="button"
          onClick={onOpen}
          className="group block w-full text-left"
          aria-label={`Chapter ${memory.chapter}: ${memory.title}. Open hidden memory.`}
        >
          <span className="relative block overflow-hidden" style={{ aspectRatio: '16 / 9' }}>
            <SmartImage
              src={memory.image}
              alt={memory.title}
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              style={{ objectPosition: memory.position || '50% 50%' }}
            />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,4,5,0.15)_0%,transparent_40%,rgba(10,5,7,0.82)_100%)]" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-black/35 px-3 py-1.5 text-[0.52rem] font-semibold uppercase tracking-[0.22em] text-gold-light backdrop-blur-md">
              {memory.date}
            </span>
            <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-gold/30 bg-black/35 text-gold-light backdrop-blur-md transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
              <Heart size={13} fill="currentColor" aria-hidden="true" />
            </span>
          </span>
          <span className="block p-5 sm:p-6">
            <span className="block font-serif text-[1.55rem] font-medium leading-[1.12] text-ivory sm:text-[1.8rem]">
              {memory.title}
            </span>
            <span className="body-copy mt-3 block text-[0.9rem] leading-[1.8]">{memory.description}</span>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.56rem] font-semibold uppercase tracking-[0.22em] text-gold/80 transition-colors group-hover:text-gold-light">
              <Sparkles size={12} aria-hidden="true" />
              Open the hidden memory
            </span>
          </span>
        </button>
      </article>
    </Reveal>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Timeline() {
  const reduce = useReducedMotion();
  const isDesktop = useIsDesktop();
  const horizontal = isDesktop && !reduce;

  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const railRef = useRef(null);
  const cardRefs = useRef([]);
  const triggerRef = useRef(null);
  const chapterRef = useRef(0);

  const [memoryIndex, setMemoryIndex] = useState(null);
  const [active, setActive] = useState(0);

  const goToChapter = useCallback((index) => {
    const st = triggerRef.current;
    const amount = st?.__amount || 0;
    if (!st || !amount) return;
    const card = cardRefs.current[index];
    const desired = card ? Math.min(amount, Math.max(0, card.offsetLeft - 40)) : 0;
    const y = st.start + (desired / amount) * (st.end - st.start);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.25 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!horizontal) return undefined;
    const section = sectionRef.current;
    const track = trackRef.current;
    const rail = railRef.current;
    if (!section || !track || !rail) return undefined;

    let tween;
    const ctx = gsap.context(() => {
      const getAmount = () =>
        Math.max(0, track.scrollWidth - (window.innerWidth - rail.offsetWidth));

      tween = gsap.to(track, {
        x: () => -getAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getAmount()}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            self.__amount = getAmount();
          },
          onUpdate: (self) => {
            section.style.setProperty('--tl-progress', self.progress.toFixed(4));
            const next = Math.min(TOTAL, Math.floor(self.progress * TOTAL + 0.0001));
            if (next !== chapterRef.current) {
              chapterRef.current = next;
              setActive(next);
            }
          },
        },
      });
      triggerRef.current = tween.scrollTrigger;
      tween.scrollTrigger.__amount = getAmount();
    }, section);

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 420);
    window.addEventListener('load', refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', refresh);
      triggerRef.current = null;
      tween?.kill();
      ctx.revert();
    };
  }, [horizontal]);

  return (
    <section
      id="story"
      ref={sectionRef}
      data-section="story"
      className={`timeline-section relative isolate bg-[linear-gradient(180deg,#080405_0%,#0d0508_50%,#080405_100%)] ${
        horizontal ? 'timeline-section--pinned h-[100svh] overflow-hidden' : 'section-shell'
      }`}
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="timeline-halo timeline-halo--a" />
        <div className="timeline-halo timeline-halo--b" />
        <div className="timeline-grain-lines" />
      </div>

      {horizontal ? (
        /* ── Desktop: pinned horizontal chapters ── */
        <div className="relative z-10 flex h-full w-full">
          <aside
            ref={railRef}
            className="relative flex h-full w-[24rem] shrink-0 flex-col justify-center pl-10 pr-6 xl:w-[27rem] xl:pl-14"
          >
            <p className="eyebrow">Our story</p>
            <h2 className="display mt-5 text-[clamp(2.5rem,3.5vw,3.8rem)] leading-[0.96] text-ivory">
              Every chapter
              <em className="gold-text mt-1 block pr-2 font-light italic">led me to you.</em>
            </h2>
            <p className="body-copy mt-5 max-w-[20.5rem] text-[0.92rem] leading-[1.8]">
              A handful of chapters from our story so far — each one a stepping stone that led me
              straight to you. Open any card to find the memory tucked inside.
            </p>

            <div className="mt-7 flex items-baseline gap-2.5">
              <span className="font-serif text-[2rem] italic leading-none text-gold-light tabular-nums">
                {String(Math.min(active + 1, TOTAL)).padStart(2, '0')}
              </span>
              <span className="text-ivory/30">/</span>
              <span className="text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-ivory/45">
                {String(TOTAL).padStart(2, '0')} chapters
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-1" role="tablist" aria-label="Story chapters">
              {memories.map((memory, index) => {
                const isActive = active === index;
                return (
                  <button
                    key={memory.title}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => goToChapter(index)}
                    className={`group flex items-center gap-3 rounded-lg py-1.5 text-left transition-colors ${
                      isActive ? 'text-gold-light' : 'text-ivory/42 hover:text-ivory/80'
                    }`}
                  >
                    <span
                      className={`h-px transition-all duration-500 ${
                        isActive ? 'w-6 bg-gold' : 'w-3 bg-white/20 group-hover:w-5 group-hover:bg-gold/50'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="w-6 font-serif text-[0.82rem] italic">{memory.chapter}</span>
                    <span className="max-w-[15rem] truncate text-[0.66rem] font-medium uppercase tracking-[0.18em]">
                      {memory.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 max-w-[15rem]">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <span className="tl-progress block h-full w-full origin-left rounded-full bg-gradient-to-r from-burgundy via-gold to-ivory shadow-[0_0_12px_rgba(212,175,122,0.6)]" />
              </div>
              <p className="mt-2.5 flex items-center gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-ivory/36">
                <span className="inline-block h-1 w-1 animate-pulse rounded-full bg-gold" aria-hidden="true" />
                Keep scrolling to turn the page
              </p>
            </div>
          </aside>

          <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
            <div
              ref={trackRef}
              className="tl-track flex items-center gap-8 py-10 pl-10 pr-[12vw] will-change-transform"
            >
              {memories.map((memory, index) => (
                <HorizontalCard
                  key={memory.title}
                  memory={memory}
                  index={index}
                  onOpen={() => setMemoryIndex(index)}
                  cardRef={(el) => {
                    cardRefs.current[index] = el;
                  }}
                />
              ))}

              {/* closing card */}
              <article className="tl-card relative flex h-[min(63vh,34rem)] w-[min(52vw,36rem)] shrink-0 flex-col justify-between overflow-hidden rounded-[1.8rem] border border-gold/30 bg-[linear-gradient(150deg,#741528_0%,#3d0c18_46%,#170609_100%)] p-9 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95),0_0_80px_-34px_rgba(212,175,122,0.5)] xl:p-11">
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(245,198,208,0.32),transparent_66%)] blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative flex items-center justify-between">
                  <span className="eyebrow !text-[0.52rem] !text-gold-light/85">To be continued</span>
                  <Stars size={22} className="text-gold-light/80" strokeWidth={1.2} aria-hidden="true" />
                </div>
                <div className="relative">
                  <p className="font-serif text-[clamp(1.85rem,2.8vw,2.7rem)] font-light italic leading-[1.18] text-ivory">
                    {future.quote}
                  </p>
                  <p className="script mt-5 text-[1.65rem] leading-none text-blush/85">
                    and every chapter after this one, with you.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToChapter(TOTAL - 1)}
                  className="relative inline-flex items-center gap-2 self-start text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-gold-light/80 transition-colors hover:text-ivory"
                >
                  <Heart size={12} fill="currentColor" aria-hidden="true" />
                  Back to the chapters
                </button>
              </article>
            </div>
          </div>
        </div>
      ) : (
        /* ── Mobile / reduced motion: vertical journey ── */
        <div className="section-inner">
          <div className="max-w-[46rem]">
            <Reveal>
              <p className="eyebrow">Our story</p>
            </Reveal>
            <h2 className="display mt-5 text-[clamp(2.5rem,7.4vw,4.8rem)] leading-[0.95] text-ivory">
              <Reveal as="span" className="block">
                Every chapter
              </Reveal>
              <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
                led me to you.
              </Reveal>
            </h2>
            <Reveal delay={0.2}>
              <p className="body-copy mt-5 max-w-[31rem]">
                A handful of chapters from our story so far — each one a stepping stone that led me
                straight to you. Open any card to find the memory tucked inside.
              </p>
            </Reveal>
          </div>

          <div className="relative mt-12 sm:mt-16">
            <span
              className="absolute bottom-6 left-[1.1rem] top-2 w-px bg-gradient-to-b from-gold/60 via-gold/25 to-transparent sm:left-[1.1rem]"
              aria-hidden="true"
            />
            <ol className="m-0 flex list-none flex-col gap-7 p-0 sm:gap-9">
              {memories.map((memory, index) => (
                <VerticalCard
                  key={memory.title}
                  memory={memory}
                  index={index}
                  onOpen={() => setMemoryIndex(index)}
                />
              ))}
            </ol>

            {/* closing note */}
            <Reveal className="relative mt-9 pl-12 sm:pl-16" y={30} amount={0.2}>
              <span
                className="absolute left-0 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-[#1d0810] text-gold shadow-[0_0_0_5px_#0a0506]"
                aria-hidden="true"
              >
                <Stars size={15} strokeWidth={1.4} />
              </span>
              <div className="overflow-hidden rounded-[1.4rem] border border-gold/25 bg-[linear-gradient(150deg,rgba(101,13,27,0.62)_0%,rgba(30,8,14,0.9)_60%,rgba(12,5,8,0.96)_100%)] p-6">
                <p className="font-serif text-[1.5rem] font-light italic leading-[1.3] text-ivory">
                  {future.quote}
                </p>
                <p className="script mt-3 text-[1.45rem] leading-none text-blush/80">
                  and every chapter after this one, with you.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      )}

      <MemoryModal index={memoryIndex} onClose={() => setMemoryIndex(null)} />
    </section>
  );
}
