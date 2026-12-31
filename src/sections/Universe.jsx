import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Star } from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSecrets } from '../context/SecretContext.jsx';
import { supportsWebGL, isLowPowerDevice } from '../lib/webgl.js';
import Reveal from '../components/ui/Reveal.jsx';
import UniverseFallback from '../components/UniverseFallback.jsx';

const LazyUniverseScene = lazy(() => import('./UniverseScene.jsx'));

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* fall back gracefully to the CSS scene */
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

const { universe, easterEggs } = personalData;

export default function Universe() {
  const { discover } = useSecrets();
  const sceneRef = useRef(null);
  const inView = useInView(sceneRef, { margin: '480px 0px 480px 0px' });
  const [webgl] = useState(() => supportsWebGL());
  const lowPower = useMemo(() => isLowPowerDevice(), []);
  const [sceneMounted, setSceneMounted] = useState(false);
  const [starIndex, setStarIndex] = useState(0);

  /* Load the Three.js scene lazily — only when she scrolls near this chapter. */
  useEffect(() => {
    if (inView) setSceneMounted(true);
  }, [inView]);

  const handleStar = () => {
    const compliments = easterEggs.stars;
    const message = compliments[starIndex % compliments.length];
    setStarIndex((value) => value + 1);
    discover('star', { title: 'A star whispered…', message });
  };

  const handleMoon = () => {
    discover('moon', {
      title: easterEggs.moon.title,
      message: `${easterEggs.moon.message} ${easterEggs.moon.signoff}`,
    });
  };

  return (
    <section
      id="universe"
      data-section="universe"
      className="universe-section section-shell relative overflow-clip bg-[#060409]"
    >
      {/* cosmic atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="universe-nebula universe-nebula--a" />
        <div className="universe-nebula universe-nebula--b" />
        <div className="universe-nebula universe-nebula--c" />
        <div className="universe-stars" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="section-inner">
        <div className="grid items-center gap-6 lg:grid-cols-[0.94fr_1.06fr] lg:gap-2">
          {/* Words */}
          <div className="relative z-10 order-2 lg:order-1">
            <Reveal>
              <p className="eyebrow !text-[0.6rem]">{universe.eyebrow}</p>
            </Reveal>

            <h2 className="display mt-6 text-[clamp(2.5rem,5vw,5.15rem)] leading-[0.98] text-ivory">
              <Reveal as="span" className="block" delay={0.05} y={26}>
                {universe.headingBefore}
              </Reveal>
              <Reveal
                as="em"
                delay={0.2}
                y={26}
                className="gold-text mt-2 block pr-2 font-light italic leading-[1.02]"
              >
                {universe.headingAccent}
              </Reveal>
            </h2>

            <Reveal delay={0.28} y={20}>
              <p className="body-copy mt-6 max-w-[32rem] text-[0.98rem]">{universe.copy}</p>
            </Reveal>

            <Reveal delay={0.36} y={18} className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
              {universe.stats.map((stat, index) => (
                <span
                  key={stat}
                  className="flex items-center gap-5 text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-ivory/48"
                >
                  {index > 0 && <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden="true" />}
                  {stat}
                </span>
              ))}
            </Reveal>

            <Reveal delay={0.44} y={18} className="mt-9 flex flex-col gap-3">
              <span className="text-[0.62rem] font-medium uppercase tracking-[0.24em] text-ivory/42">
                {universe.starHint}
              </span>
              <div className="flex items-center gap-2.5">
                {[0, 1, 2].map((index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={handleStar}
                    aria-label={`Reveal a compliment from star ${index + 1}`}
                    title="Tap a star"
                    className="star-button group relative grid h-11 w-11 place-items-center rounded-full border border-gold/20 bg-gold/[0.04] text-gold transition-all duration-500 hover:scale-110 hover:border-gold/60 hover:bg-gold/10"
                    style={{ animationDelay: `${index * 0.7}s` }}
                  >
                    <span className="absolute inset-0 rounded-full bg-gold/20 opacity-0 blur-lg transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
                    <Star
                      size={index === 1 ? 12 : 15}
                      strokeWidth={1.2}
                      fill="currentColor"
                      className="relative"
                      aria-hidden="true"
                    />
                  </button>
                ))}
                <span className="script ml-1 text-[1.2rem] text-blush/60">make a little wish</span>
              </div>
            </Reveal>
          </div>

          {/* 3D scene */}
          <div
            ref={sceneRef}
            className="relative order-1 h-[24rem] sm:h-[31rem] lg:order-2 lg:h-[41rem]"
          >
            <div className="absolute inset-0" aria-hidden="true">
              <div className="universe-scene-glow" />
              {webgl && sceneMounted ? (
                <SceneBoundary fallback={<UniverseFallback />}>
                  <Suspense fallback={<UniverseFallback />}>
                    <LazyUniverseScene active={inView} lowPower={lowPower} />
                  </Suspense>
                </SceneBoundary>
              ) : (
                <UniverseFallback />
              )}
            </div>

            <button
              type="button"
              onClick={handleMoon}
              aria-label={`Tap the moon for a hidden message: ${easterEggs.moonHint}`}
              title={easterEggs.moonHint}
              className="moon-button group absolute right-1 top-0 z-20 flex flex-col items-center gap-2 sm:right-4 sm:top-2"
            >
              <span className="relative grid h-16 w-16 place-items-center sm:h-[4.6rem] sm:w-[4.6rem]">
                <span className="moon-halo" aria-hidden="true" />
                <span className="moon-crescent" aria-hidden="true" />
              </span>
              <span className="hidden text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-gold/55 transition-colors group-hover:text-gold-light sm:block">
                {universe.moonHint}
              </span>
            </button>

            <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 text-center text-[0.5rem] font-semibold uppercase tracking-[0.24em] text-ivory/28 sm:tracking-[0.28em]">
              <span className="sm:hidden">Touch the stars · let the universe follow</span>
              <span className="hidden sm:inline">Move your cursor · let the universe follow</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
