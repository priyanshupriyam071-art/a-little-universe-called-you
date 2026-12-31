import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Quote, Sparkles } from 'lucide-react';
import personalData from '../data/personalData.js';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { wishesSection, birthdayWishes } = personalData;

const NOTE_STYLES = {
  polaroid: {
    card: 'wish-note--polaroid bg-[linear-gradient(168deg,#fdf6ea_0%,#f4e7d3_58%,#ead7bd_100%)] text-[#3b2220] border border-white/40',
    from: 'text-[#650d1b]',
    meta: 'text-[#6b4a3a]/75',
    message: 'font-serif italic',
    tape: 'bg-[#d8c19d]/65',
  },
  sticky: {
    card: 'wish-note--sticky bg-[linear-gradient(158deg,#fbe3e6_0%,#f2c4cc_100%)] text-[#3a1a20] border border-white/35',
    from: 'text-[#6a1020]',
    meta: 'text-[#6a2a35]/65',
    tape: 'bg-[#f3e3c6]/75',
  },
  glass: {
    card: 'wish-note--glass border border-gold/22 bg-[linear-gradient(150deg,rgba(48,14,24,0.72)_0%,rgba(16,8,11,0.82)_58%,rgba(9,5,7,0.9)_100%)] text-ivory backdrop-blur-xl',
    from: 'text-gold-light',
    meta: 'text-ivory/45',
    tape: 'bg-gold/25',
  },
  paper: {
    card: 'wish-note--paper bg-[linear-gradient(165deg,#f8eedc_0%,#ecd9be_100%)] text-[#3b2220] border border-white/35',
    from: 'text-[#650d1b]',
    meta: 'text-[#6b4a3a]/70',
    tape: 'bg-[#c9b08a]/55',
  },
  burgundy: {
    card: 'wish-note--burgundy border border-gold/32 bg-[linear-gradient(150deg,#7d182a_0%,#4b0d19_48%,#23070d_100%)] text-ivory',
    from: 'text-gold-light',
    meta: 'text-ivory/50',
    tape: 'bg-gold/30',
  },
};

const TILTS = [-1.6, 1.2, -0.9, 1.5, -1.1, 0.8, -0.6];

function WishNote({ wish, index }) {
  const reduce = useReducedMotion();
  const s = NOTE_STYLES[wish.style] || NOTE_STYLES.glass;
  const tilt = TILTS[index % TILTS.length];
  const featured = wish.style === 'burgundy';

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduce ? 0.25 : 0.85, ease: EASE, delay: reduce ? 0 : (index % 3) * 0.07 }}
      className="mb-6 break-inside-avoid px-1 pt-3 sm:mb-8"
    >
      <figure
        className={`wish-note group relative m-0 rounded-[0.55rem] px-6 pb-6 pt-7 shadow-[0_26px_60px_-26px_rgba(0,0,0,0.88)] sm:px-7 sm:pb-7 sm:pt-8 ${s.card}`}
        style={{ '--tilt': `${tilt}deg` }}
      >
        {/* washi tape */}
        <span
          className={`wish-tape absolute -top-3 left-1/2 h-6 w-[4.6rem] -translate-x-1/2 -rotate-2 rounded-[2px] shadow-[0_3px_6px_rgba(0,0,0,0.25)] ${s.tape}`}
          aria-hidden="true"
        />
        <Quote
          size={20}
          strokeWidth={1.2}
          className={`mb-3 opacity-35 ${wish.style === 'glass' || featured ? 'text-gold-light' : 'text-[#7a2a33]'}`}
          aria-hidden="true"
        />

        <blockquote
          className={`m-0 text-[1.08rem] leading-[1.68] sm:text-[1.13rem] ${s.message} ${
            wish.style === 'sticky' || wish.style === 'paper' ? 'not-italic' : ''
          }`}
        >
          {wish.message}
        </blockquote>

        <figcaption className="mt-5 flex items-end justify-between gap-3 border-t border-current/10 pt-4">
          <span className="min-w-0">
            <span className={`block script text-[1.5rem] leading-none ${s.from}`}>{wish.from}</span>
            <span className={`mt-1.5 block text-[0.5rem] font-semibold uppercase tracking-[0.2em] ${s.meta}`}>
              {wish.relation}
            </span>
          </span>
          {featured ? (
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold-light" aria-hidden="true">
              <Heart size={13} fill="currentColor" strokeWidth={1.3} />
            </span>
          ) : (
            <Sparkles
              size={14}
              className={`shrink-0 ${wish.style === 'glass' ? 'text-gold/55' : 'text-[#7a2a33]/40'}`}
              aria-hidden="true"
            />
          )}
        </figcaption>
      </figure>
    </motion.div>
  );
}

export default function WishesWall() {
  return (
    <section
      id="wishes"
      data-section="wishes"
      className="wishes-section section-shell relative overflow-clip bg-[radial-gradient(70%_60%_at_50%_0%,rgba(101,13,27,0.36),transparent_58%),linear-gradient(180deg,#080405_0%,#0d0608_50%,#080405_100%)]"
    >
      {/* wall texture */}
      <div className="wishes-wall-texture pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="section-inner relative">
        <div className="mx-auto max-w-[52rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">{wishesSection.eyebrow}</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.55rem,6.2vw,5.6rem)] leading-[0.94] text-ivory">
            <Reveal as="span" className="block">
              {wishesSection.titleLead}
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              {wishesSection.titleAccent}
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[33rem]">{wishesSection.subtitle}</p>
          </Reveal>
        </div>

        <div className="mt-12 columns-1 gap-0 sm:columns-2 lg:mt-16 lg:columns-3">
          {birthdayWishes.map((wish, index) => (
            <WishNote key={`${wish.from}-${index}`} wish={wish} index={index} />
          ))}
        </div>

        <Reveal delay={0.1} className="mt-4 text-center">
          <p className="mx-auto flex max-w-[28rem] items-center justify-center gap-2.5 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-ivory/36">
            <Heart size={11} className="text-blush/70" fill="currentColor" aria-hidden="true" />
            pinned here with love by the people who adore you
            <Heart size={11} className="text-blush/70" fill="currentColor" aria-hidden="true" />
          </p>
        </Reveal>
      </div>
    </section>
  );
}
