import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SoundProvider, useSound } from './context/SoundContext.jsx';
import { SecretProvider, useSecrets } from './context/SecretContext.jsx';
import {
  ScrollTrigger,
  destroySmoothScroll,
  initSmoothScroll,
  lockScroll,
  resetScrollLocks,
  scrollToTop,
  unlockScroll,
} from './lib/scroll.js';

import Opening from './sections/Opening.jsx';
import Hero from './sections/Hero.jsx';
import Universe from './sections/Universe.jsx';
import Gallery from './sections/Gallery.jsx';
import StatsBand from './sections/StatsBand.jsx';
import Reasons from './sections/Reasons.jsx';
import QuoteInterlude from './sections/QuoteInterlude.jsx';
import Timeline from './sections/Timeline.jsx';
import LittleThings from './sections/LittleThings.jsx';
import BirthdayMoment from './sections/BirthdayMoment.jsx';
import Cake from './sections/Cake.jsx';
import Gifts from './sections/Gifts.jsx';
import Letters from './sections/Letters.jsx';
import Soundtrack from './sections/Soundtrack.jsx';
import ThousandHearts from './sections/ThousandHearts.jsx';
import Film from './sections/Film.jsx';
import LoveLetter from './sections/LoveLetter.jsx';
import WishesWall from './sections/WishesWall.jsx';
import Future from './sections/Future.jsx';
import Finale from './sections/Finale.jsx';

import Navigation from './components/Navigation.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import GrainOverlay from './components/GrainOverlay.jsx';
import BackToTop from './components/BackToTop.jsx';

/**
 * The whole scroll journey. Mounted only after the opening screen is opened,
 * and remounted fresh whenever she chooses to replay the experience.
 */
function Experience({ onReplay }) {
  const { visitSection } = useSecrets();

  /* Track which chapters have been explored — this quietly unlocks the hidden page. */
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main section[id][data-section]'));
    if (!sections.length) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((section) => visitSection(section.dataset.section));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visitSection(entry.target.dataset.section);
        }
      },
      { rootMargin: '-32% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [visitSection]);

  /* Re-measure pinned sections once fonts and late images settle. */
  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      if (cancelled) return;
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const timers = [
      window.setTimeout(refresh, 450),
      window.setTimeout(refresh, 1400),
      window.setTimeout(refresh, 2600),
    ];
    window.addEventListener('load', refresh);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to the celebration
      </a>

      <ScrollProgress />
      <Navigation visible />
      <GrainOverlay />
      <CustomCursor />

      <main id="main-content" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <Hero ready />
        <Universe />
        <Gallery />
        <StatsBand />
        <Reasons />
        <QuoteInterlude index={0} eyebrow="A quiet thought" />
        <Timeline />
        <LittleThings />
        <BirthdayMoment />
        <Cake />
        <Gifts />
        <Letters />
        <Soundtrack />
        <QuoteInterlude index={1} eyebrow="In every lifetime" />
        <ThousandHearts />
        <Film />
        <LoveLetter />
        <WishesWall />
        <Future />
        <QuoteInterlude index={2} eyebrow="Before the last page" />
        <Finale onReplay={onReplay} />
      </main>

      <BackToTop visible />
    </>
  );
}

function BirthdayApp() {
  const { start, playSfx, isPlaying, togglePlay } = useSound();
  const { closeSecretLetter } = useSecrets();
  const [entered, setEntered] = useState(false);
  const [introOpen, setIntroOpen] = useState(true);
  const [runId, setRunId] = useState(0);

  /* Smooth scrolling + a predictable start at the top of the page. */
  useEffect(() => {
    let previous = 'auto';
    try {
      previous = window.history.scrollRestoration || 'auto';
      window.history.scrollRestoration = 'manual';
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0);
    initSmoothScroll();
    return () => {
      destroySmoothScroll();
      try {
        window.history.scrollRestoration = previous;
      } catch {
        /* ignore */
      }
    };
  }, []);

  /* Keep the page still while the opening screen is in front. */
  useEffect(() => {
    if (!introOpen) return undefined;
    lockScroll();
    return () => unlockScroll();
  }, [introOpen]);

  const handleBegin = useCallback(() => {
    // This click is the user gesture that lets the music begin.
    start();
    playSfx('sparkle');
    setEntered(true);
    setIntroOpen(false);
  }, [start, playSfx]);

  const handleReplay = useCallback(() => {
    if (isPlaying) togglePlay();
    closeSecretLetter();
    resetScrollLocks();
    scrollToTop({ immediate: true });
    setEntered(false);
    setRunId((id) => id + 1);
    setIntroOpen(true);
  }, [isPlaying, togglePlay, closeSecretLetter]);

  return (
    <div className="relative min-h-[100svh] bg-ink text-ivory">
      {entered && <Experience key={runId} onReplay={handleReplay} />}

      <AnimatePresence>
        {introOpen && <Opening key={`opening-${runId}`} onBegin={handleBegin} />}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <SoundProvider>
      <SecretProvider>
        <BirthdayApp />
      </SecretProvider>
    </SoundProvider>
  );
}
