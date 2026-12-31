import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Pause, Play, Sparkles } from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSound } from '../context/SoundContext.jsx';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal, { WordReveal } from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { loveLetter, signature } = personalData;

export default function LoveLetter() {
  const { isPlaying, togglePlay, currentTrack } = useSound();
  const reduce = useReducedMotion();

  const heading = useMemo(() => {
    const match = loveLetter.heading.match(/^(.*?)(one thing\.{0,3})$/i);
    if (match) return { lead: match[1].trim(), accent: match[2].trim() };
    return { lead: loveLetter.heading, accent: '' };
  }, []);

  const signatureLines = String(signature || '').split('\n').filter(Boolean);

  return (
    <section
      id="love-letter"
      data-section="love-letter"
      className="love-letter-section section-shell relative overflow-clip bg-[radial-gradient(75%_65%_at_28%_38%,rgba(101,13,27,0.4),transparent_58%),linear-gradient(180deg,#080405_0%,#0c0508_48%,#080405_100%)]"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="love-spotlight" />
        <div className="absolute inset-0 opacity-70">
          <GoldenDust count={34} palette="gold" opacity={0.6} interactive speed={0.8} />
        </div>
      </div>

      <div className="section-inner relative">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          {/* Photo */}
          <Reveal y={40} amount={0.15} className="relative mx-auto w-full max-w-[26rem] lg:mx-0">
            <div className="love-photo-frame relative">
              <span className="love-photo-ring" aria-hidden="true" />
              <span className="love-photo-ring love-photo-ring--two" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[1.5rem] border border-gold/40 bg-[#12070a] p-2 shadow-[0_50px_110px_-40px_rgba(0,0,0,0.95),0_0_80px_-34px_rgba(212,175,122,0.5)]">
                <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[1.15rem]" style={{ aspectRatio: '4 / 5' }}>
                  <SmartImage
                    src={loveLetter.photo}
                    alt={loveLetter.photoCaption}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: loveLetter.photoPosition || '50% 42%' }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,4,5,0)_55%,rgba(8,4,5,0.72)_100%)]" />
                  <div className="absolute inset-x-4 bottom-4 text-center">
                    <span className="script text-[1.55rem] leading-none text-gold-light/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
                      {loveLetter.photoCaption}
                    </span>
                  </div>
                </div>
              </div>
              <span
                className="absolute -right-3 top-10 grid h-12 w-12 rotate-6 place-items-center rounded-full border border-gold/50 bg-[#12070a]/85 text-gold shadow-[0_10px_26px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md sm:-right-5 sm:h-14 sm:w-14"
                aria-hidden="true"
              >
                <Heart size={18} fill="currentColor" strokeWidth={1.3} />
              </span>
            </div>
          </Reveal>

          {/* Letter paper */}
          <Reveal y={40} delay={0.08} amount={0.12} className="relative">
            <div className="love-paper relative overflow-hidden rounded-[1.7rem] px-6 pb-8 pt-9 text-[#38201d] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)] sm:px-10 sm:pb-9 sm:pt-11 lg:px-12">
              <span className="love-paper__edge" aria-hidden="true" />
              <Sparkles className="absolute right-7 top-7 text-[#7a2a33]/30" size={24} strokeWidth={1.2} aria-hidden="true" />

              <p className="relative text-[0.56rem] font-bold uppercase tracking-[0.3em] text-[#7a2a33]">
                {loveLetter.eyebrow}
              </p>

              <h2 className="relative mt-4 font-serif text-[clamp(2.15rem,4.6vw,3.7rem)] font-medium leading-[1.02] tracking-[-0.02em] text-[#3a1019]">
                <Reveal as="span" className="block" y={22} duration={0.8}>
                  {heading.lead}
                </Reveal>
                {heading.accent && (
                  <Reveal
                    as="em"
                    className="mt-1 block font-light italic text-[#7a1728]"
                    y={22}
                    delay={0.1}
                    duration={0.8}
                  >
                    {heading.accent}
                  </Reveal>
                )}
              </h2>

              <div className="relative mt-6 space-y-4 border-t border-[#7a2a33]/15 pt-6 font-serif text-[1.13rem] leading-[1.78] text-[#3b2420] sm:text-[1.22rem]">
                {loveLetter.paragraphs.map((paragraph, index) => (
                  <WordReveal
                    key={index}
                    as="p"
                    text={paragraph}
                    delay={0.05 * index}
                    stagger={0.028}
                    duration={0.6}
                    className={
                      index === 0
                        ? 'font-medium italic text-[#4a141e]'
                        : undefined
                    }
                  />
                ))}
              </div>

              <Reveal delay={0.15} className="relative mt-6">
                <p className="script text-[1.42rem] leading-snug text-[#7a2a33] sm:text-[1.55rem]">
                  {loveLetter.ps}
                </p>
              </Reveal>

              <div className="relative mt-7 flex flex-col gap-5 border-t border-[#7a2a33]/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-pressed={isPlaying}
                  className="group inline-flex items-center gap-3 self-start rounded-full border border-[#7a2a33]/30 bg-[#7a2a33]/[0.06] px-4 py-2.5 text-left transition-colors duration-500 hover:border-[#7a2a33]/60 hover:bg-[#7a2a33]/[0.12]"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#650d1b] text-[#fff4e8] shadow-[0_6px_14px_-6px_rgba(70,10,20,0.8)] transition-transform duration-500 group-hover:scale-110">
                    {isPlaying ? (
                      <Pause size={12} fill="currentColor" strokeWidth={1.4} aria-hidden="true" />
                    ) : (
                      <Play size={12} fill="currentColor" strokeWidth={1.4} className="ml-0.5" aria-hidden="true" />
                    )}
                  </span>
                  <span>
                    <span className="block text-[0.56rem] font-bold uppercase tracking-[0.2em] text-[#4a141e]">
                      {isPlaying ? 'Our soundtrack is playing' : loveLetter.playLabel}
                    </span>
                    {currentTrack && (
                      <span className="mt-0.5 block font-serif text-[0.9rem] italic text-[#7a2a33]/75">
                        {isPlaying ? `${currentTrack.title} · ${currentTrack.artist}` : 'a little music for the words'}
                      </span>
                    )}
                  </span>
                </button>

                <motion.div
                  className="text-right"
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12, rotate: 2 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
                >
                  {signatureLines.map((line, index) => (
                    <span
                      key={line}
                      className={`block script leading-[1.05] text-[#650d1b] ${
                        index === 0 ? 'text-[1.85rem] sm:text-[2.05rem]' : 'text-[1.6rem] sm:text-[1.78rem]'
                      }`}
                    >
                      {line}
                    </span>
                  ))}
                </motion.div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
