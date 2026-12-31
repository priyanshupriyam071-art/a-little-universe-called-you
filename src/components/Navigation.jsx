import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  KeyRound,
  Menu,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useSound } from '../context/SoundContext.jsx';
import { useSecrets } from '../context/SecretContext.jsx';
import { lockScroll, scrollToTarget, scrollToTop, unlockScroll } from '../lib/scroll.js';

const DESKTOP_LINKS = [
  { id: 'universe', label: 'Universe' },
  { id: 'gallery', label: 'Her' },
  { id: 'reasons', label: 'Reasons' },
  { id: 'story', label: 'Story' },
  { id: 'letters', label: 'Letters' },
  { id: 'wishes', label: 'Wishes' },
];

const CHAPTERS = [
  { id: 'home', label: 'The beginning' },
  { id: 'universe', label: 'A universe for you' },
  { id: 'gallery', label: 'Through my eyes' },
  { id: 'reasons', label: 'Reasons I adore you' },
  { id: 'story', label: 'Our story' },
  { id: 'little-things', label: 'The little things' },
  { id: 'cake', label: 'The cake' },
  { id: 'gifts', label: 'Little surprises' },
  { id: 'letters', label: 'Open-when letters' },
  { id: 'soundtrack', label: 'Our soundtrack' },
  { id: 'hearts', label: 'A thousand hearts' },
  { id: 'film', label: 'Our film' },
  { id: 'love-letter', label: 'A letter from my heart' },
  { id: 'wishes', label: 'Birthday wishes' },
  { id: 'future', label: 'Still to come' },
  { id: 'finale', label: 'Happy birthday' },
];

function MobileMenu({ onClose }) {
  const { explorerReady, openSecretLetter, foundCount, totalSecrets } = useSecrets();
  const { soundEnabled, toggleSound, togglePlay, isPlaying } = useSound();

  useEffect(() => {
    lockScroll();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockScroll();
    };
  }, [onClose]);

  const go = (id) => {
    onClose();
    // Wait for the exit animation to finish and release the scroll lock
    // before asking Lenis to travel to the chosen chapter.
    window.setTimeout(() => {
      if (id === 'home') scrollToTop({ immediate: false, duration: 1.5 });
      else scrollToTarget(id, { offset: -4 });
    }, 760);
  };

  return (
    <motion.div
      id="mobile-menu"
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-[radial-gradient(120%_80%_at_85%_0%,rgba(101,13,27,0.5),transparent_55%),linear-gradient(180deg,#0c0609_0%,#080506_100%)] px-6 pb-10 pt-24 sm:px-10 lg:hidden"
      initial={{ opacity: 0, clipPath: 'circle(0% at 92% 5%)' }}
      animate={{ opacity: 1, clipPath: 'circle(150% at 92% 5%)' }}
      exit={{ opacity: 0, clipPath: 'circle(0% at 92% 5%)' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      data-lenis-prevent
    >
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Chapters of us</p>
          <span className="script text-xl text-blush/80">for {`you`} ♡</span>
        </div>

        <nav aria-label="Chapters" className="mt-7 grid grid-cols-2 gap-x-5">
          {CHAPTERS.map((chapter, index) => (
            <motion.button
              key={chapter.id}
              type="button"
              onClick={() => go(chapter.id)}
              className="group flex items-baseline gap-2.5 border-b border-gold/12 py-3 text-left transition-colors hover:border-gold/40"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + index * 0.025, duration: 0.45 }}
            >
              <span className="font-sans text-[0.55rem] tracking-[0.2em] text-gold/55">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-serif text-[1.16rem] leading-tight text-ivory/85 transition-colors group-hover:text-gold-light">
                {chapter.label}
              </span>
            </motion.button>
          ))}
        </nav>

        <div className="mt-8 space-y-3">
          {explorerReady && (
            <motion.button
              type="button"
              onClick={() => {
                onClose();
                window.setTimeout(() => openSecretLetter(), 260);
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-gold/30 bg-gold/8 px-4 py-3.5 text-left"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <span className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gold/15 text-gold">
                  <KeyRound size={16} strokeWidth={1.6} />
                </span>
                <span>
                  <span className="block font-serif text-lg leading-tight text-gold-light">
                    A hidden page is waiting
                  </span>
                  <span className="text-[0.66rem] uppercase tracking-[0.2em] text-ivory/50">
                    {foundCount} of {totalSecrets} little secrets found
                  </span>
                </span>
              </span>
              <Sparkles size={16} className="text-gold" />
            </motion.button>
          )}

          <div className="flex items-center justify-between rounded-2xl border border-gold/12 bg-white/[0.02] px-4 py-2.5">
            <span className="flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.22em] text-ivory/55">
              <Heart size={13} className="text-blush" fill="currentColor" />
              Our soundtrack
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="rounded-full border border-gold/25 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] text-ivory/80 transition-colors hover:border-gold hover:text-gold-light"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/25 text-ivory/80 transition-colors hover:border-gold hover:text-gold-light"
              >
                {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
            </div>
          </div>
        </div>

        <p className="mt-auto pt-8 text-center font-serif text-sm italic text-ivory/40">
          Made with love, just for you.
        </p>
      </div>
    </motion.div>
  );
}

export default function Navigation({ visible = true }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const { soundEnabled, toggleSound, isPlaying } = useSound();
  const { explorerReady, openSecretLetter } = useSecrets();

  useEffect(() => {
    if (!visible) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    if (!sections.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-43% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) setMenuOpen(false);
  }, [visible]);

  const go = (id) => {
    if (id === 'home') scrollToTop({ immediate: false, duration: 1.5 });
    else scrollToTarget(id, { offset: -4 });
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 sm:px-6 sm:pt-4"
        initial={{ y: -70, opacity: 0 }}
        animate={visible ? { y: 0, opacity: 1 } : { y: -70, opacity: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: visible ? 0.15 : 0 }}
        style={{ pointerEvents: visible ? 'auto' : 'none' }}
      >
        <div
          className={`mx-auto flex h-[3.45rem] max-w-[1340px] items-center justify-between gap-3 rounded-full border px-3 pl-4 transition-all duration-700 sm:px-4 sm:pl-5 ${
            scrolled || menuOpen
              ? 'border-gold/16 bg-[#0a0507]/78 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-2xl'
              : 'border-transparent bg-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => go('home')}
            className="group flex shrink-0 items-center gap-2.5 text-left"
            aria-label="A Little Universe Called You — back to top"
          >
            <span className="relative grid h-8 w-8 place-items-center rounded-full border border-gold/45 bg-gold/5 text-gold transition-colors group-hover:border-gold group-hover:bg-gold/12">
              <Heart size={12} fill="currentColor" strokeWidth={1.5} />
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-blush shadow-[0_0_8px_rgba(245,198,208,0.9)]" />
            </span>
            <span className="hidden font-serif text-[1.08rem] italic leading-none tracking-wide text-ivory/90 sm:block">
              A Little Universe
              <span className="block font-sans text-[0.48rem] not-italic uppercase tracking-[0.36em] text-gold/70">
                called you
              </span>
            </span>
          </button>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {DESKTOP_LINKS.map((link) => {
              const isActive = active === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative rounded-full px-3.5 py-2 font-sans text-[0.61rem] font-semibold uppercase tracking-[0.2em] transition-colors ${
                    isActive ? 'text-gold-light' : 'text-ivory/58 hover:text-ivory'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-1 rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,122,0.9)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {explorerReady && (
              <motion.button
                type="button"
                onClick={openSecretLetter}
                aria-label="Open the hidden page"
                title="A hidden page is waiting"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-gold/8 text-gold transition-all hover:border-gold hover:bg-gold/15"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                <KeyRound size={15} strokeWidth={1.7} />
                <span className="absolute right-1 top-1 h-1.5 w-1.5 animate-ping rounded-full bg-blush opacity-80" />
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-blush" />
              </motion.button>
            )}

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Sound on' : 'Sound off'}
              className={`flex h-10 items-center gap-2 rounded-full border px-3 transition-all ${
                soundEnabled
                  ? 'border-gold/35 bg-gold/8 text-gold-light'
                  : 'border-white/10 bg-white/[0.02] text-ivory/45 hover:border-gold/30 hover:text-ivory/75'
              }`}
            >
              {soundEnabled ? <Volume2 size={15} strokeWidth={1.7} /> : <VolumeX size={15} strokeWidth={1.7} />}
              <span className="hidden text-[0.56rem] font-semibold uppercase tracking-[0.2em] xl:inline">
                {soundEnabled ? (isPlaying ? 'Playing' : 'Sound on') : 'Sound off'}
              </span>
              {soundEnabled && isPlaying && (
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="nav-eq-bar w-[2px] rounded-full bg-gold"
                      style={{ animationDelay: `${i * 0.16}s` }}
                    />
                  ))}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open chapter menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/22 bg-white/[0.02] text-ivory/85 transition-colors hover:border-gold/60 hover:text-gold-light lg:hidden"
            >
              <Menu size={17} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>{menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}</AnimatePresence>
    </>
  );
}
