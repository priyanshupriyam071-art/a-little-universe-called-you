import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSecrets } from '../context/SecretContext.jsx';
import Modal from '../components/ui/Modal.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { gallery, photos } = personalData;
const galleryPhotos = photos.filter((photo) => photo.showInGallery !== false);
const filmPhotos = photos.filter((photo) => photo.showInFilm !== false);

/* ────────────────────────────────────────────────────────────────────────── */
/*  Masonry card                                                              */
/* ────────────────────────────────────────────────────────────────────────── */
function GalleryCard({ photo, index, onOpen }) {
  const reduce = useReducedMotion();
  const isPolaroid = photo.style === 'polaroid';
  const tilt = [-1.8, 1.4, -1.1, 1.9, -1.5, 1.2][index % 6];

  return (
    <motion.article
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 46, rotate: tilt * 2.2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0.25 : 0.95, ease: EASE, delay: reduce ? 0 : (index % 3) * 0.07 }}
      className="gallery-card group relative mb-5 break-inside-avoid sm:mb-6 lg:mb-8"
    >
      {isPolaroid ? (
        <button
          type="button"
          onClick={() => onOpen(index)}
          aria-label={`Open photo: ${photo.caption}`}
          className="gallery-polaroid block w-full bg-[linear-gradient(160deg,#fbf4e8,#efe2cf)] p-3 pb-5 text-left shadow-[0_26px_60px_-26px_rgba(0,0,0,0.85)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-3.5 sm:pb-6"
          style={{ '--tilt': `${tilt}deg` }}
        >
          <span className="relative block overflow-hidden bg-[#1a0d10]" style={{ aspectRatio: '1 / 1' }}>
            <SmartImage
              src={photo.src}
              alt={photo.alt}
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              style={{ objectPosition: photo.position || '50% 50%' }}
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b0a0f]/55 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            <span className="pointer-events-none absolute right-3 top-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full border border-white/25 bg-black/30 text-ivory opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <Maximize2 size={14} strokeWidth={1.6} aria-hidden="true" />
            </span>
          </span>
          <span className="mt-4 block px-1.5 sm:mt-5">
            <span className="block font-serif text-[1.12rem] italic leading-snug text-[#3c1a20]">
              {photo.caption}
            </span>
            <span className="mt-1.5 flex items-center justify-between gap-3">
              <span className="script text-[1.28rem] leading-none text-[#8a4a3d]">{photo.handwritten}</span>
              {photo.note && (
                <span className="flex items-center gap-1 text-[0.5rem] font-semibold uppercase tracking-[0.18em] text-[#7d5a4c]/80">
                  <Heart size={9} fill="currentColor" aria-hidden="true" />
                  note
                </span>
              )}
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onOpen(index)}
          aria-label={`Open photo: ${photo.caption}`}
          className="gallery-editorial group/card relative block w-full overflow-hidden rounded-[1.15rem] border border-gold/18 bg-[#12080b] text-left shadow-[0_30px_70px_-34px_rgba(0,0,0,0.9)] transition-[border-color,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-gold/45 sm:rounded-[1.4rem]"
        >
          <span
            className="relative block overflow-hidden bg-[#1a0d10]"
            style={{ aspectRatio: photo.ratio || '4 / 5' }}
          >
            <SmartImage
              src={photo.src}
              alt={photo.alt}
              className="h-full w-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
              style={{ objectPosition: photo.position || '50% 50%' }}
            />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,4,5,0)_38%,rgba(8,4,5,0.82)_100%)]" />
            <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_0%,rgba(255,220,180,0.14),transparent_60%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

            {/* top row */}
            <span className="absolute inset-x-4 top-4 flex items-start justify-between sm:inset-x-5 sm:top-5">
              <span className="flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-[0.5rem] font-semibold uppercase tracking-[0.24em] text-ivory/80 backdrop-blur-md">
                <Sparkles size={10} className="text-gold" aria-hidden="true" />
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="grid h-9 w-9 translate-y-1 place-items-center rounded-full border border-white/25 bg-black/30 text-ivory opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                <Maximize2 size={14} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </span>

            {/* bottom caption */}
            <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6">
              <span className="block translate-y-2 font-serif text-[1.28rem] italic leading-tight text-ivory transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 sm:text-[1.5rem]">
                {photo.caption}
              </span>
              <span className="mt-1.5 flex items-center justify-between gap-4">
                <span className="script text-[1.32rem] leading-none text-gold-light/90 opacity-80 transition-opacity duration-700 group-hover:opacity-100">
                  {photo.handwritten}
                </span>
                {photo.note && (
                  <span className="shrink-0 translate-y-2 rounded-full border border-gold/30 bg-[#0c0608]/55 px-2.5 py-1 text-[0.48rem] font-semibold uppercase tracking-[0.18em] text-gold-light/85 opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    hidden note
                  </span>
                )}
              </span>
            </span>
          </span>
        </button>
      )}
    </motion.article>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Lightbox                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
function Lightbox({ index, onClose, onStep }) {
  const { discover } = useSecrets();
  const reduce = useReducedMotion();
  const [noteVisible, setNoteVisible] = useState(false);
  const photo = index !== null ? galleryPhotos[index] : null;

  useEffect(() => {
    setNoteVisible(false);
  }, [index]);

  useEffect(() => {
    if (index === null) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onStep(1);
      if (event.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onStep]);

  const revealNote = () => {
    setNoteVisible(true);
    discover('photo');
  };

  return (
    <Modal
      open={index !== null}
      onClose={onClose}
      labelledBy="lightbox-caption"
      closeLabel="Close photo"
      panelClassName="w-full max-w-[76rem]"
      zClass="z-[220]"
    >
      {photo && (
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.8fr)] lg:gap-9">
          {/* image */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={photo.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985, filter: 'blur(6px)' }}
                transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
                className="relative mx-auto max-h-[58svh] w-full overflow-hidden rounded-[1.2rem] border border-gold/25 bg-[#0d0608] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95),0_0_70px_-30px_rgba(212,175,122,0.4)] lg:max-h-[76svh]"
                style={{ aspectRatio: photo.ratio || '4 / 5' }}
              >
                <SmartImage
                  src={photo.src}
                  alt={photo.alt}
                  priority
                  className="h-full w-full object-cover"
                  style={{ objectPosition: photo.position || '50% 50%' }}
                />
                <div className="pointer-events-none absolute inset-0 rounded-[1.2rem] ring-1 ring-inset ring-white/10" />
              </motion.div>
            </AnimatePresence>

            {/* arrows */}
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gold/30 bg-[#0b0507]/65 text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold-light sm:-left-5 sm:h-11 sm:w-11"
            >
              <ChevronLeft size={19} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gold/30 bg-[#0b0507]/65 text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold-light sm:-right-5 sm:h-11 sm:w-11"
            >
              <ChevronRight size={19} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>

          {/* words */}
          <div className="flex flex-col items-start px-1 pb-3 lg:pb-0">
            <span className="eyebrow !text-[0.55rem]">
              {String(index + 1).padStart(2, '0')} / {String(galleryPhotos.length).padStart(2, '0')}
            </span>
            <h3
              id="lightbox-caption"
              className="mt-4 font-serif text-[clamp(1.7rem,3.2vw,2.5rem)] font-light italic leading-[1.12] text-ivory"
            >
              {photo.caption}
            </h3>
            <p className="script mt-2.5 text-[1.6rem] leading-none text-gold-light/90">{photo.handwritten}</p>

            {photo.note && (
              <div className="mt-7 w-full">
                {noteVisible ? (
                  <motion.div
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
                    className="relative rounded-2xl border border-gold/25 bg-[linear-gradient(150deg,rgba(101,13,27,0.32),rgba(20,8,11,0.72))] p-5 sm:p-6"
                  >
                    <Sparkles size={16} className="mb-3 text-gold" aria-hidden="true" />
                    <p className="font-serif text-[1.12rem] leading-[1.65] text-ivory/88 sm:text-[1.2rem]">
                      “{photo.note}”
                    </p>
                    <p className="script mt-3 text-right text-[1.3rem] leading-none text-blush/85">
                      — something I never say enough
                    </p>
                  </motion.div>
                ) : (
                  <button
                    type="button"
                    onClick={revealNote}
                    className="group inline-flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-gold/35 bg-gold/[0.04] px-4 py-4 text-left transition-colors hover:border-gold/70 hover:bg-gold/[0.08]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gold/12 text-gold">
                        <Heart size={14} fill="currentColor" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-serif text-[1.05rem] italic leading-tight text-ivory/90">
                          {gallery.noteButton}
                        </span>
                        <span className="mt-0.5 block text-[0.54rem] font-semibold uppercase tracking-[0.2em] text-gold/65">
                          {gallery.noteHint}
                        </span>
                      </span>
                    </span>
                    <Sparkles
                      size={17}
                      className="shrink-0 text-gold/70 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            )}

            <div className="mt-7 flex items-center gap-2">
              {galleryPhotos.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onStep(dotIndex - index)}
                  aria-label={`Go to photo ${dotIndex + 1}: ${item.caption}`}
                  aria-current={dotIndex === index ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    dotIndex === index ? 'w-6 bg-gold' : 'w-1.5 bg-white/20 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const stripRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateStrip = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 12);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  }, []);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return undefined;
    updateStrip();
    el.addEventListener('scroll', updateStrip, { passive: true });
    window.addEventListener('resize', updateStrip);
    return () => {
      el.removeEventListener('scroll', updateStrip);
      window.removeEventListener('resize', updateStrip);
    };
  }, [updateStrip]);

  const stepLightbox = useCallback((delta) => {
    setLightboxIndex((current) => {
      if (current === null) return current;
      const total = galleryPhotos.length;
      return (current + delta + total) % total;
    });
  }, []);

  const nudgeStrip = (direction) => {
    const el = stripRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.72, 620);
    el.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  /* Pointer drag-to-scroll for desktop filmstrip */
  const onStripPointerDown = (event) => {
    if (event.pointerType === 'touch') return;
    const el = stripRef.current;
    if (!el) return;
    dragRef.current = { active: true, startX: event.clientX, scrollLeft: el.scrollLeft, moved: 0 };
    el.setPointerCapture?.(event.pointerId);
  };
  const onStripPointerMove = (event) => {
    const drag = dragRef.current;
    const el = stripRef.current;
    if (!drag.active || !el) return;
    const delta = event.clientX - drag.startX;
    drag.moved = Math.max(drag.moved, Math.abs(delta));
    el.scrollLeft = drag.scrollLeft - delta;
  };
  const endStripDrag = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (event?.pointerId !== undefined) stripRef.current?.releasePointerCapture?.(event.pointerId);
    window.setTimeout(() => {
      dragRef.current.moved = 0;
    }, 40);
  };

  const openFromStrip = (photoId) => {
    const targetIndex = galleryPhotos.findIndex((photo) => photo.id === photoId);
    if (targetIndex >= 0) setLightboxIndex(targetIndex);
  };

  const totalPhotos = useMemo(() => galleryPhotos.length, []);

  return (
    <section
      id="gallery"
      data-section="gallery"
      className="gallery-section section-shell relative bg-[linear-gradient(180deg,#070405_0%,#100609_46%,#0a0406_100%)]"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="gallery-halo gallery-halo--a" />
        <div className="gallery-halo gallery-halo--b" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#070405] to-transparent" />
      </div>

      <div className="section-inner">
        {/* Header */}
        <div className="grid items-end gap-6 md:grid-cols-[1.25fr_0.75fr] md:gap-12">
          <div>
            <Reveal>
              <p className="eyebrow">{gallery.eyebrow}</p>
            </Reveal>
            <h2 className="display mt-6 text-[clamp(2.7rem,6.8vw,6.3rem)] leading-[0.92] text-ivory">
              <Reveal as="span" className="block" y={30}>
                {gallery.titleLead}
              </Reveal>{' '}
              <Reveal as="em" className="gold-text block pb-2 pr-2 font-light italic" delay={0.12} y={30}>
                {gallery.titleAccent}
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.2} y={22} className="md:pb-3">
            <p className="body-copy max-w-[25rem] text-[1rem] md:ml-auto md:text-right">
              {gallery.subtitle}
            </p>
            <div className="mt-5 flex items-center gap-3 md:justify-end">
              <span className="thin-rule hidden max-w-[5rem] md:block" />
              <span className="text-[0.56rem] font-semibold uppercase tracking-[0.26em] text-gold/70">
                {String(totalPhotos).padStart(2, '0')} frames · one muse
              </span>
            </div>
          </Reveal>
        </div>

        {/* Masonry */}
        <div className="mt-12 columns-1 gap-5 sm:columns-2 sm:gap-6 lg:mt-16 lg:columns-3 lg:gap-8">
          {galleryPhotos.map((photo, index) => (
            <GalleryCard key={photo.id} photo={photo} index={index} onOpen={setLightboxIndex} />
          ))}

          {/* closing quote tile inside the masonry flow */}
          <Reveal
            className="mb-5 break-inside-avoid sm:mb-6 lg:mb-8"
            y={36}
            amount={0.15}
          >
            <div className="relative overflow-hidden rounded-[1.3rem] border border-gold/22 bg-[linear-gradient(155deg,rgba(101,13,27,0.55),rgba(28,7,12,0.9)_55%,rgba(12,5,8,0.95))] p-6 sm:p-7">
              <Sparkles size={20} className="text-gold" aria-hidden="true" />
              <p className="mt-5 font-serif text-[1.55rem] font-light italic leading-[1.25] text-ivory/92">
                “Every version of you is my favourite version of you.”
              </p>
              <p className="script mt-4 text-[1.45rem] leading-none text-blush/80">and I mean every one.</p>
              <div className="mt-6 flex items-center gap-2.5 border-t border-gold/15 pt-4 text-[0.52rem] font-semibold uppercase tracking-[0.24em] text-gold/60">
                <Heart size={11} fill="currentColor" aria-hidden="true" />
                from your biggest fan
              </div>
            </div>
          </Reveal>
        </div>

        {/* Filmstrip */}
        <div className="mt-16 lg:mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Reveal>
                <p className="eyebrow !text-[0.56rem]">{gallery.filmTitle}</p>
              </Reveal>
              <Reveal as="p" delay={0.08} className="mt-3 max-w-[34rem] font-serif text-[clamp(1.35rem,2.3vw,1.85rem)] font-light italic leading-snug text-ivory/82">
                {gallery.filmSubtitle}
              </Reveal>
            </div>
            <Reveal delay={0.12} className="flex items-center gap-3">
              <span className="mr-1 hidden text-[0.54rem] font-semibold uppercase tracking-[0.24em] text-ivory/40 sm:block">
                {gallery.filmHint}
              </span>
              <button
                type="button"
                onClick={() => nudgeStrip(-1)}
                disabled={!canPrev}
                aria-label="Scroll filmstrip left"
                className="grid h-11 w-11 place-items-center rounded-full border border-gold/25 text-ivory/80 transition-all hover:border-gold hover:text-gold-light disabled:opacity-30 disabled:hover:border-gold/25 disabled:hover:text-ivory/80"
              >
                <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => nudgeStrip(1)}
                disabled={!canNext}
                aria-label="Scroll filmstrip right"
                className="grid h-11 w-11 place-items-center rounded-full border border-gold/25 text-ivory/80 transition-all hover:border-gold hover:text-gold-light disabled:opacity-30 disabled:hover:border-gold/25 disabled:hover:text-ivory/80"
              >
                <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <Reveal delay={0.1} y={26} className="relative mt-7">
            {/* film perforation rails */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-around px-2" aria-hidden="true">
              {Array.from({ length: 26 }).map((_, i) => (
                <span key={i} className="h-[7px] w-[14px] rounded-[2px] bg-black/70 shadow-[inset_0_0_0_1px_rgba(212,175,122,0.14)]" />
              ))}
            </div>
            <div
              ref={stripRef}
              className="no-scrollbar filmstrip flex cursor-grab select-none gap-4 overflow-x-auto scroll-smooth px-1 pb-4 pt-7 active:cursor-grabbing sm:gap-5"
              onPointerDown={onStripPointerDown}
              onPointerMove={onStripPointerMove}
              onPointerUp={endStripDrag}
              onPointerCancel={endStripDrag}
              onPointerLeave={endStripDrag}
              role="region"
              aria-label="Filmstrip of photos"
              tabIndex={0}
            >
              {filmPhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    if (dragRef.current.moved > 6) return;
                    openFromStrip(photo.id);
                  }}
                  aria-label={`Open ${photo.caption} in the lightbox`}
                  className="filmstrip-frame group relative w-[74vw] max-w-[24rem] shrink-0 snap-start overflow-hidden rounded-lg border border-gold/15 bg-[#0d0608] text-left sm:w-[21rem] lg:w-[25rem]"
                >
                  <span className="relative block overflow-hidden" style={{ aspectRatio: '16 / 10' }}>
                    <SmartImage
                      src={photo.src}
                      alt={photo.alt}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                      style={{ objectPosition: photo.position || '50% 50%' }}
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
                    <span className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                      <span className="font-serif text-[1.08rem] italic leading-tight text-ivory/95">
                        {photo.caption}
                      </span>
                      <span className="shrink-0 font-sans text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-gold/80">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <Lightbox
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onStep={stepLightbox}
      />
    </section>
  );
}
